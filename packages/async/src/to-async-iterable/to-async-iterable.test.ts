import { describe, expect, it, vi } from "vitest";
import { toAsyncIterable } from "./to-async-iterable.js";

/** Reads every item into an array. */
async function collect<Item>(source: AsyncIterable<Item>): Promise<Item[]> {
    const items: Item[] = [];
    for await (const item of source) items.push(item);

    return items;
}

/** A stream of `items` that reports when it is cancelled. */
function createStream(
    items: readonly number[],
    cancel: () => void = () => undefined,
): ReadableStream<number> {
    let index = 0;

    return new ReadableStream({
        pull(controller) {
            if (index >= items.length) controller.close();
            else controller.enqueue(items[index++] as number);
        },
        cancel,
    });
}

describe("toAsyncIterable", () => {
    it("reads an array, a set, a generator and a promise of one", async () => {
        async function* generate(): AsyncGenerator<number> {
            yield 1;
            yield 2;
        }

        for (const source of [
            [1, 2],
            new Set([1, 2]),
            generate(),
            Promise.resolve([1, 2]),
            createStream([1, 2]),
            Promise.resolve(createStream([1, 2])),
        ]) {
            await expect(
                collect(toAsyncIterable<number>(source)),
            ).resolves.toEqual([1, 2]);
        }
    });

    it("cancels a stream when the loop ends early", async () => {
        const cancel = vi.fn();
        const stream = createStream([1, 2, 3], cancel);
        for await (const item of toAsyncIterable(stream)) {
            expect(item).toBe(1);
            break;
        }

        expect(cancel).toHaveBeenCalledOnce();
        expect(stream.locked).toBe(false);
    });

    it("passes on the error of a stream", async () => {
        const stream = new ReadableStream<number>({
            pull: (controller) => controller.error(new Error("broken")),
        });

        await expect(collect(toAsyncIterable(stream))).rejects.toThrow(
            "broken",
        );
    });

    it("closes an iterable when the loop ends early", async () => {
        let isClosed = false;
        async function* generate(): AsyncGenerator<number> {
            try {
                yield 1;
                yield 2;
            } finally {
                isClosed = true;
            }
        }
        for await (const _item of toAsyncIterable(generate())) break;

        expect(isClosed).toBe(true);
    });

    it("closes the source when a promise item rejects", async () => {
        let isClosed = false;
        function* generate(): Generator<Promise<number>> {
            try {
                yield Promise.reject(new Error("bad item"));
                yield Promise.resolve(2);
            } finally {
                isClosed = true;
            }
        }
        const read = toAsyncIterable<number | Promise<number>>(generate());

        await expect(collect(read)).rejects.toThrow("bad item");
        expect(isClosed).toBe(true);
        await expect(read.next()).resolves.toMatchObject({ done: true });
    });

    it("reads a string and an iterable of promises", async () => {
        await expect(collect(toAsyncIterable("abc"))).resolves.toEqual([
            "a",
            "b",
            "c",
        ]);
        await expect(
            collect(toAsyncIterable([Promise.resolve(1), 2])),
        ).resolves.toEqual([1, 2]);
    });

    it("gives nothing after it has ended or was closed", async () => {
        const read = toAsyncIterable([1]);
        await collect(read);
        const closed = toAsyncIterable([1, 2]);
        await closed.next();
        await closed.return?.();
        await closed.return?.();

        await expect(read.next()).resolves.toEqual({
            done: true,
            value: undefined,
        });
        await expect(closed.next()).resolves.toEqual({
            done: true,
            value: undefined,
        });
    });
});
