import { describe, expect, it } from "vitest";
import { isPostalCode } from "./is-postal-code.js";

describe("isPostalCode", () => {
    it("matches known country patterns", () => {
        expect(isPostalCode({ text: "90210", country: "US" })).toBe(true);
        expect(isPostalCode({ text: "90210-1234", country: "us" })).toBe(true);
        expect(isPostalCode({ text: "12345", country: "DE" })).toBe(true);
        expect(isPostalCode({ text: "SW1A 1AA", country: "GB" })).toBe(true);
        expect(isPostalCode({ text: "560001", country: "IN" })).toBe(true);
        expect(isPostalCode({ text: "12", country: "US" })).toBe(false);
        expect(isPostalCode({ text: "1", country: "ZZ" })).toBe(false);
        expect(isPostalCode({ text: "12345", country: "" })).toBe(false);
        expect(isPostalCode({ text: "12345", country: "eſ" })).toBe(false);
    });

    it.each([
        { input: { text: "", country: "US" }, expected: false },
        { input: { text: "👨‍👩‍👧", country: "US" }, expected: false },
        { input: { text: "e\u0301", country: "US" }, expected: false },
        { input: { text: "\r\n", country: "US" }, expected: false },
        { input: { text: "\uD800", country: "US" }, expected: false },
        { input: { text: "مرحبا", country: "US" }, expected: false },
        { input: { text: "你好", country: "US" }, expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isPostalCode(input)).toBe(expected);
    });

    it.each([
        { input: { text: "SW1A\t1AA", country: "GB" }, expected: false },
        { input: { text: "1234\nAB", country: "NL" }, expected: false },
        { input: { text: "SW1A 1AA", country: "GB" }, expected: true },
        { input: { text: "123 45", country: "SE" }, expected: true },
    ])("handles $input", ({ input, expected }) => {
        expect(isPostalCode(input)).toBe(expected);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "90210", country: "US" });
        expect(isPostalCode(input)).toBe(true);
        expect(input).toEqual({ text: "90210", country: "US" });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isPostalCode({ text: "1".repeat(100_000), country: "US" })).toBe(
            false,
        );
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
