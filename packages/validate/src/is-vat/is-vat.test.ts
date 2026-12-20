import { describe, expect, it } from "vitest";
import { isVat } from "./is-vat.js";

describe("isVat", () => {
    it("checks Belgium, the United Kingdom, and the Netherlands", () => {
        expect(isVat("BE0428759497")).toBe(true);
        expect(isVat("BE 0428.7594-97")).toBe(true);
        expect(isVat("BE0428759498")).toBe(false);
        expect(isVat("GB123456782")).toBe(true);
        expect(isVat("GB123456783")).toBe(false);
        expect(isVat("GB123456782001")).toBe(true);
        expect(isVat("NL123456782B01")).toBe(true);
        expect(isVat("NL123456783B01")).toBe(false);
        expect(isVat({ text: "0428759497", country: "BE" })).toBe(true);
    });

    it("uses patterns for other prefixes", () => {
        expect(isVat("DE123456789")).toBe(true);
        expect(isVat("DE12345678")).toBe(false);
        expect(isVat("FRAB123456789")).toBe(true);
        expect(isVat("XX123")).toBe(false);
        expect(isVat({ text: "BE0428759497", country: "NL" })).toBe(false);
        expect(isVat({ text: "1", country: "ZZ" })).toBe(false);
        expect(isVat({ text: "1", country: "XX" })).toBe(false);
        expect(isVat({ text: "1", country: "" })).toBe(false);
    });

    it.each([
        { input: "", expected: false },
        { input: "👨‍👩‍👧", expected: false },
        { input: "e\u0301", expected: false },
        { input: "\r\n", expected: false },
        { input: "\uD800", expected: false },
        { input: "مرحبا", expected: false },
        { input: "你好", expected: false },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(isVat(input)).toBe(expected);
    });

    it.each([
        { text: "BE428759497", options: {}, expected: true },
        {
            text: "0428759497",
            options: { country: "be" },
            expected: true,
        },
        {
            text: "BE0428759497",
            options: { country: "BE" },
            expected: true,
        },
        { text: "XX123456789", options: {}, expected: false },
        { text: "GB000000000", options: {}, expected: true },
        { text: "NL100000060B01", options: {}, expected: false },
        { text: "NL100000083B01", options: {}, expected: true },
        { text: "BE0000000097", options: {}, expected: true },
        { text: "GBGD123", options: {}, expected: true },
        {
            text: "DE 123456789",
            options: { country: "DE" },
            expected: true,
        },
        { text: "NL000099998B57", options: {}, expected: true },
        { text: "NL002455799B11", options: {}, expected: true },
        { text: "NL002455799B12", options: {}, expected: false },
        { text: "GB123456727", options: {}, expected: true },
        { text: "eſX12345674", options: {}, expected: false },
        { text: "esX1234567L", options: {}, expected: true },
        { text: "DE\t136695976", options: {}, expected: false },
        { text: "DE 136-695.976", options: {}, expected: true },
    ])("returns $expected for $text", ({ text, options, expected }) => {
        expect(isVat({ text, ...options })).toBe(expected);
    });

    it("uses EL, and GR is not a known prefix", () => {
        expect(isVat("EL123456789")).toBe(true);
        expect(isVat("GR123456789")).toBe(false);
        expect(isVat({ text: "123456789", country: "GR" })).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "DE123456789", country: "DE" });
        expect(isVat(input)).toBe(true);
        expect(input).toEqual({ text: "DE123456789", country: "DE" });
    });

    it("finishes a long hostile input in well under one second", () => {
        const start = performance.now();
        expect(isVat(`DE${"1".repeat(100_000)}`)).toBe(false);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
