import { describe, expect, it } from "vitest";
import { mapAsyncIterable } from "./map-async-iterable.js";
import { sleep } from "../sleep/sleep.js";

/** Counts from 0 to `count - 1` and records what was read and closed. */
async function* countTo(
    count: number,
    log: { read: number; isClosed: boolean } = { read: 0, isClosed: false },
): AsyncGenerator<number> {
    try {
        for (let item = 0; item < count; item += 1) {
            log.read += 1;
            yield item;
        }
    } finally {
        log.isClosed = true;
    }
}

/** Reads every item into an array. */
async function collect<Item>(source: AsyncIterable<Item>): Promise<Item[]> {
    const items: Item[] = [];
    for await (const item of source) items.push(item);

    return items;
}

describe("mapAsyncIterable", () => {
    it.each([1, 2, 5, 100])(
        "keeps the order with a concurrency of %s",
        async (concurrency) => {
            let active = 0;
            let mostActive = 0;
            const results = await collect(
                mapAsyncIterable({
                    source: countTo(20),
                    mapper: async (item, index) => {
                        active += 1;
                        mostActive = Math.max(mostActive, active);
                        await sleep(item % 3);
                        active -= 1;
                        return [item * 2, index];
                    },
                    concurrency,
                }),
            );

            expect(results).toEqual(
                Array.from({ length: 20 }, (_, item) => [item * 2, item]),
            );
            expect(mostActive).toBeLessThanOrEqual(concurrency);
            if (concurrency > 1) expect(mostActive).toBeGreaterThan(1);
        },
    );

    it("reads a plain iterable and an empty one", async () => {
        const mapper = (item: number): number => item + 1;

        await expect(
            collect(mapAsyncIterable({ source: [1, 2], mapper })),
        ).resolves.toEqual([2, 3]);
        await expect(
            collect(mapAsyncIterable({ source: [], mapper, concurrency: 3 })),
        ).resolves.toEqual([]);
    });

    it("reads at most concurrency items ahead and closes on an early exit", async () => {
        const log = { read: 0, isClosed: false };
        for await (const item of mapAsyncIterable({
            source: countTo(1000, log),
            mapper: (item) => item,
            concurrency: 3,
        })) {
            await sleep(1);
            if (item === 1) break;
        }
        await sleep(1);

        expect(log.read).toBeLessThanOrEqual(5);
        expect(log.isClosed).toBe(true);
    });

    it("gives the results before a failure, then rejects and closes", async () => {
        const log = { read: 0, isClosed: false };
        const seen: number[] = [];
        const read = async (): Promise<void> => {
            for await (const item of mapAsyncIterable({
                source: countTo(10, log),
                mapper: async (item) => {
                    if (item === 2) throw new Error("bad");
                    return item;
                },
                concurrency: 4,
            })) {
                seen.push(item);
            }
        };

        await expect(read()).rejects.toThrow("bad");
        await sleep(1);
        expect(seen).toEqual([0, 1]);
        expect(log.isClosed).toBe(true);
    });

    it("rejects with an error of the source", async () => {
        async function* broken(): AsyncGenerator<number> {
            yield 1;
            throw new Error("source");
        }

        await expect(
            collect(
                mapAsyncIterable({
                    source: broken(),
                    mapper: (item) => item,
                    concurrency: 3,
                }),
            ),
        ).rejects.toThrow("source");
    });

    it("does not hang on an exit while the source is silent", async () => {
        async function* silent(): AsyncGenerator<number> {
            yield 1;
            await new Promise(() => undefined);
        }
        for await (const _item of mapAsyncIterable({
            source: silent(),
            mapper: (item) => item,
            concurrency: 2,
        })) {
            break;
        }
    });

    it.each([0, -1, 1.5, Number.NaN])(
        "throws for concurrency %s",
        async (concurrency) => {
            await expect(
                collect(
                    mapAsyncIterable({
                        source: [1],
                        mapper: (item) => item,
                        concurrency,
                    }),
                ),
            ).rejects.toThrow(
                new RangeError(
                    `mapAsyncIterable: concurrency must be a positive integer or Infinity, received ${concurrency}`,
                ),
            );
        },
    );

    it("maps and reads nothing more after the loop has ended", async () => {
        let reads = 0;
        const source: AsyncIterable<number> = {
            [Symbol.asyncIterator]: () => ({
                next: async () => {
                    reads += 1;
                    const value = reads;
                    await sleep(5);
                    return { done: false, value };
                },
            }),
        };
        const mapped: number[] = [];
        for await (const _item of mapAsyncIterable({
            source,
            mapper: (item) => {
                mapped.push(item);
                return item;
            },
            concurrency: 3,
        })) {
            break;
        }
        const readsAtEnd = reads;
        const mappedAtEnd = [...mapped];
        await sleep(40);

        expect(mapped).toEqual(mappedAtEnd);
        expect(reads).toBe(readsAtEnd);
    });

    it("reads the characters of a string", async () => {
        await expect(
            collect(
                mapAsyncIterable({
                    source: "abc",
                    mapper: (letter) => letter.toUpperCase(),
                }),
            ),
        ).resolves.toEqual(["A", "B", "C"]);
    });
});
