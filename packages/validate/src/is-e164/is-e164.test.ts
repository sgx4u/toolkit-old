import { describe, expect, it } from "vitest";
import { isE164 } from "./is-e164.js";

describe("isE164", () => {
    it("checks the shape", () => {
        expect(isE164("+14155552671")).toBe(true);
        expect(isE164("14155552671")).toBe(true);
        expect(isE164("12345678")).toBe(true);
        expect(isE164("123")).toBe(false);
        expect(isE164("+1 415 555 2671")).toBe(false);
        expect(isE164("01234567")).toBe(false);
        expect(isE164("+012345678")).toBe(false);
        expect(isE164("")).toBe(false);
        expect(isE164("+")).toBe(false);
        expect(isE164("1234567890123456")).toBe(false);
    });

    it.each([
        { input: "👨‍👩‍👧", expected: false },
        { input: "e\u0301", expected: false },
        { input: "\r\n", expected: false },
        { input: "\uD800", expected: false },
        { input: "مرحبا", expected: false },
        { input: "你好", expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isE164(input)).toBe(expected);
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isE164("1".repeat(100_000))).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
