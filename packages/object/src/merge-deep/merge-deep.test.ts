import { describe, expect, it } from "vitest";
import { mergeDeep } from "./merge-deep.js";

describe("mergeDeep", () => {
    const first = Object.freeze({
        a: Object.freeze({ b: 1 }),
        list: Object.freeze([{ x: 1 }, { x: 2 }]),
    });
    const second = Object.freeze({
        a: Object.freeze({ c: 2 }),
        list: Object.freeze([{ y: 3 }]),
    });

    it.each([
        ["replace", [{ y: 3 }]],
        ["concat", [{ x: 1 }, { x: 2 }, { y: 3 }]],
        ["mergeByIndex", [{ x: 1, y: 3 }, { x: 2 }]],
    ] as const)("merges arrays with %s", (arrays, list) => {
        expect(mergeDeep({ objects: [first, second], arrays })).toEqual({
            a: { b: 1, c: 2 },
            list,
        });
    });

    it("keeps an earlier value over undefined", () => {
        expect(mergeDeep({ objects: [{ a: 1 }, { a: undefined }] })).toEqual({
            a: 1,
        });
        expect(mergeDeep({ objects: [] })).toEqual({});
    });

    it("cannot reach a prototype", () => {
        const hostile = JSON.parse('{"__proto__":{"admin":true}}') as object;
        const merged = mergeDeep({ objects: [hostile] });

        expect(merged).toEqual({});
        expect(({} as Record<string, unknown>)["admin"]).toBeUndefined();
    });

    it("copies nested data and keeps a cycle", () => {
        const source: Record<string, unknown> = { nested: {} };
        source["self"] = source;
        const merged = mergeDeep({ objects: [source] });

        expect(merged["nested"]).not.toBe(source["nested"]);
        expect(merged["self"]).toBe(merged);
    });

    it("reads the own properties of a class instance in the list", () => {
        class Settings {
            port = 80;
        }

        expect(
            mergeDeep({ objects: [new Settings(), { a: 1 }] }),
        ).toStrictEqual({ port: 80, a: 1 });
    });

    it("merges many objects without changing them, also around a cycle", () => {
        const objects = [{ a: { b: [1] } }, { a: { b: [2] } }, { a: { c: 3 } }];

        expect(mergeDeep({ objects, arrays: "concat" })).toStrictEqual({
            a: { b: [1, 2], c: 3 },
        });
        expect(objects[0]).toStrictEqual({ a: { b: [1] } });

        const loop: Record<string, unknown> = { n: 1 };
        loop["self"] = loop;
        const merged = mergeDeep<{ n: number; self: { n: number } }>({
            objects: [loop, { self: { n: 2 } }],
        });

        expect(merged.n).toBe(1);
        expect(merged.self.n).toBe(2);
    });
});
