import { describe, expect, it } from "vitest";
import { findPath } from "./find-path.js";

describe("findPath", () => {
    it("returns the first path", () => {
        const object = Object.freeze({ a: [{ id: 7 }], b: 7 });

        expect(findPath({ object, predicate: (value) => value === 7 })).toBe(
            "a[0].id",
        );
        expect(findPath({ object, predicate: () => false })).toBeUndefined();
    });
});
