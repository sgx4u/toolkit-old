import { describe, expect, it } from "vitest";
import { isShallowEqual } from "./is-shallow-equal.js";

describe("isShallowEqual", () => {
    it.each([
        [{ a: 1 }, { a: 1 }, true],
        [[1, 2], [1, 2], true],
        [1, 1, true],
        [{ a: {} }, { a: {} }, false],
        [{ a: 1 }, { b: 1 }, false],
        [[1], { 0: 1 }, false],
        [new Date(0), new Date(0), false],
    ])("compares %o with %o", (first, second, expected) => {
        expect(isShallowEqual({ first, second })).toBe(expected);
    });
});
