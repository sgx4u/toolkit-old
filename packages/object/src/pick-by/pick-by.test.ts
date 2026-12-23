import { describe, expect, it, expectTypeOf } from "vitest";
import { pickBy } from "./pick-by.js";

describe("pickBy", () => {
    it("filters by the predicate", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(pickBy({ object, predicate: (value) => value > 1 })).toEqual({
            b: 2,
        });
        expect(
            pickBy({ object, predicate: (_value, key) => key === "a" }),
        ).toEqual({ a: 1 });
    });

    it("types the copy of an array as an object keyed by index", () => {
        expectTypeOf(
            pickBy({ object: [1, 2], predicate: () => true }),
        ).toEqualTypeOf<Record<string, number>>();
    });
});
