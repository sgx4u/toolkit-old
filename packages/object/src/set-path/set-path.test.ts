import { describe, expect, it } from "vitest";
import { setPath } from "./set-path.js";

describe("setPath", () => {
    const object = Object.freeze({
        a: Object.freeze({ b: 1 }),
        keep: {},
        date: new Date(0),
    });

    it("writes into copies", () => {
        const result = setPath({ object, path: "a.c[0]", value: 2 });

        expect(result.a).toEqual({ b: 1, c: [2] });
        expect(result.keep).toBe(object.keep);
        expect(object.a).toEqual({ b: 1 });
    });

    it("replaces a primitive on the way", () => {
        expect(setPath({ object: { a: 1 }, path: "a.b", value: 2 })).toEqual({
            a: { b: 2 },
        });
        expect(setPath({ object: [1], path: "[1]", value: 2 })).toEqual([1, 2]);
        expect(
            setPath({
                object: { byId: {} },
                path: "byId.4000000000",
                value: 1,
            }),
        ).toEqual({ byId: { "4000000000": 1 } });
    });

    it.each(["", "__proto__.admin", "date.year", "x.list[4000000000]"])(
        "returns the input for %j",
        (path) => {
            expect(setPath({ object, path, value: 1 })).toBe(object);
            expect(({} as Record<string, unknown>)["admin"]).toBeUndefined();
        },
    );

    it("writes an ordinary constructor key without touching a prototype", () => {
        const written = setPath({
            object: {},
            path: "constructor.prototype.admin",
            value: 1,
        });

        expect(written).toEqual({ constructor: { prototype: { admin: 1 } } });
        expect(({} as Record<string, unknown>)["admin"]).toBeUndefined();
    });

    it("creates an object for a number after a dot", () => {
        expect(
            setPath({ object: {}, path: "byId.42.name", value: "x" }),
        ).toEqual({ byId: { 42: { name: "x" } } });
        expect(
            setPath({ object: { a: [1, 2] }, path: "a.1", value: 3 }),
        ).toEqual({ a: [1, 3] });
    });

    it.each([-1, 4e9, "abc", 0])(
        "does not write the length of an array (%s)",
        (value) => {
            const object = { a: [1] };

            expect(setPath({ object, path: "a.length", value })).toBe(object);
            expect(setPath({ object, path: "a.length.b", value })).toBe(object);
        },
    );
});
