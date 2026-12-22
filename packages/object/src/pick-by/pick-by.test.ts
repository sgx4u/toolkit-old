import { describe, expect, it } from "vitest";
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
});
