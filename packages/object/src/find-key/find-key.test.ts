import { describe, expect, it } from "vitest";
import { findKey } from "./find-key.js";

describe("findKey", () => {
    it("returns the first matching key", () => {
        const object = Object.freeze({ a: 1, b: 2 });

        expect(findKey({ object, predicate: (value) => value === 2 })).toBe(
            "b",
        );
        expect(findKey({ object, predicate: () => false })).toBeUndefined();
    });
});
