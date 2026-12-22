import { describe, expect, it } from "vitest";
import { mergeAsyncIterables } from "./merge-async-iterables.js";
import { sleep } from "../sleep/sleep.js";

/** Yields `name` with a number every `interval` ms, and records the close. */
async function* tick(
    name: string,
    count: number,
    interval: number,
    closed: string[] = [],
): AsyncGenerator<string> {
    try {
        for (let index = 1; index <= count; index += 1) {
            await sleep(interval);
            yield `${name}${index}`;
        }
    } finally {
        closed.push(name);
    }
}

describe("mergeAsyncIterables", () => {
    it("gives every item, with each source in order", async () => {
        const items: string[] = [];
        for await (const item of mergeAsyncIterables([
            tick("a", 5, 3),
            tick("b", 5, 1),
            ["c1", "c2"],
        ])) {
            items.push(item);
        }

        expect(items).toHaveLength(12);
        for (const name of ["a", "b", "c"]) {
            const own = items.filter((item) => item.startsWith(name));
            expect(own).toEqual([...own].sort());
        }
        expect(items.indexOf("c1")).toBeLessThan(items.indexOf("a1"));
        expect(items.indexOf("b2")).toBeLessThan(items.indexOf("a5"));
    });

    it("gives each ready source its turn", async () => {
        const items: number[] = [];
        for await (const item of mergeAsyncIterables([
            [1, 1, 1],
            [2, 2, 2],
        ])) {
            items.push(item);
        }

        expect(items).toEqual([1, 2, 1, 2, 1, 2]);
    });

    it("closes every source on an early exit, without waiting for a silent one", async () => {
        const closed: string[] = [];
        async function* silent(): AsyncGenerator<string> {
            await new Promise(() => undefined);
            yield "never";
        }
        for await (const _item of mergeAsyncIterables([
            silent(),
            tick("a", 3, 1, closed),
        ])) {
            break;
        }
        await sleep(5);

        expect(closed).toEqual(["a"]);
    });

    it("rejects with the first failure and closes the others", async () => {
        const closed: string[] = [];
        async function* broken(): AsyncGenerator<string> {
            yield "x";
            throw new Error("broken");
        }
        const read = async (): Promise<void> => {
            for await (const _item of mergeAsyncIterables([
                broken(),
                tick("a", 100, 1, closed),
            ])) {
                // Reads until the failure.
            }
        };

        await expect(read()).rejects.toThrow("broken");
        await sleep(5);
        expect(closed).toEqual(["a"]);
    });

    it("gives nothing for no sources", async () => {
        const items: unknown[] = [];
        for await (const item of mergeAsyncIterables([])) items.push(item);

        expect(items).toEqual([]);
    });
});
