import { describe, expect, it } from "vitest";
import { isEqualConstantTime } from "./is-equal-constant-time.js";

describe("isEqualConstantTime", () => {
    it.each<[string | Uint8Array, string | Uint8Array, boolean]>([
        ["abc", "abc", true],
        ["", "", true],
        ["abc", "abd", false],
        ["abc", "ab", false],
        ["ab", "abc", false],
        ["", "a", false],
        ["a", "", false],
        ["aa", "a", false],
        ["\uD800", "\uD801", false],
        ["é", new Uint8Array([0xc3, 0xa9]), true],
        [new Uint8Array([1, 2]), new Uint8Array([1, 2]), true],
        [new Uint8Array([1, 2]), new Uint8Array([1, 3]), false],
    ])("compares %j and %j", (value, expected, result) => {
        expect(isEqualConstantTime({ value, expected })).toBe(result);
    });
});
