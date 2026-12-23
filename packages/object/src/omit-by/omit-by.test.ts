import { describe, expect, it, expectTypeOf } from "vitest";
import { omitBy } from "./omit-by.js";

describe("omitBy", () => {
    it("filters by the predicate", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(omitBy({ object, predicate: (value) => value > 1 })).toEqual({
            a: 1,
        });
        expect(
            omitBy({ object, predicate: (_value, key) => key === "a" }),
        ).toEqual({ b: 2 });
    });
});

describe("omitBy with deep", () => {
    const isUndefined = (value: unknown): boolean => value === undefined;

    it("removes entries at every level and keeps array items", () => {
        const object = Object.freeze({
            a: undefined,
            b: null,
            c: { d: undefined },
            list: [undefined, { e: undefined, f: "" }, []],
        });

        expect(
            omitBy({ object, predicate: isUndefined, deep: true }),
        ).toStrictEqual({
            b: null,
            c: {},
            list: [undefined, { f: "" }, []],
        });
    });

    it("does not enter a removed value or a class instance", () => {
        const keys: string[] = [];
        const when = new Date(0);
        const result = omitBy({
            object: { _id: { a: 1 }, when },
            predicate: (_value, key) => {
                keys.push(key);
                return key === "_id";
            },
            deep: true,
        });

        expect(keys).toEqual(["_id", "when"]);
        expect(result.when).toBe(when);
    });

    it("keeps a root array", () => {
        const result = omitBy({
            object: [{ __v: 0, id: 1 }],
            predicate: (_value, key) => key === "__v",
            deep: true,
        });

        expect(result).toEqual([{ id: 1 }]);
    });

    it("points a cycle to the copy", () => {
        const object: Record<string, unknown> = { drop: undefined };
        object["self"] = object;
        const result = omitBy({ object, predicate: isUndefined, deep: true });

        expect(result["self"]).toBe(result);
        expect(Object.keys(result)).toEqual(["self"]);
    });

    it("keeps what is below the depth limit", () => {
        let object: Record<string, unknown> = {};
        for (let level = 0; level < 600; level += 1) object = { a: object };

        expect(() =>
            omitBy({ object, predicate: isUndefined, deep: true }),
        ).not.toThrow();
    });

    it("takes a plain boolean and types nested keys as optional", () => {
        const flag = Math.random() < 2;
        const result = omitBy({
            object: { a: { b: 1 }, list: [{ c: 2 }] },
            predicate: (value) => value === 1,
            deep: flag,
        });
        // @ts-expect-error a nested key can be missing
        const count: number = result.a?.b;

        expect(count).toBeUndefined();
        expect(result.list?.[0]?.c).toBe(2);
    });

    it("gives a shared object one copy", () => {
        const shared = { a: 1, b: 2 };
        const result = omitBy({
            object: { x: shared, y: shared },
            predicate: (_value, key) => key === "b",
            deep: true,
        });

        expect(result).toEqual({ x: { a: 1 }, y: { a: 1 } });
        expect(result.x).toBe(result.y);
    });

    it("types the copy of an array as an object keyed by index", () => {
        const result = omitBy({ object: [1, 2, 3], predicate: () => false });

        expectTypeOf(result).toEqualTypeOf<Record<string, number>>();
        expect(result).toEqual({ "0": 1, "1": 2, "2": 3 });
    });
});
