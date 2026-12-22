import { describe, expect, it } from "vitest";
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
