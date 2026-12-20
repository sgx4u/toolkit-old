import { describe, expect, it } from "vitest";
import { isNanoId } from "./is-nano-id.js";

describe("isNanoId", () => {
    it("matches every documented example", () => {
        expect(isNanoId("V1StGXR8_Z5jdHi6B-myT")).toBe(true);
        expect(isNanoId("A".repeat(21))).toBe(true);
        expect(isNanoId("short")).toBe(false);
        expect(isNanoId({ text: "abab", length: 4, alphabet: "ab" })).toBe(
            true,
        );
    });

    it("limits characters to a custom alphabet and clamps length", () => {
        expect(isNanoId({ text: "abca", length: 4, alphabet: "ab" })).toBe(
            false,
        );
        expect(isNanoId({ text: "abc", length: 0 })).toBe(false);
        expect(isNanoId({ text: "", length: 0 })).toBe(true);
        expect(isNanoId({ text: "", length: Number.NaN })).toBe(true);
        expect(isNanoId({ text: "ab", length: 2.9 })).toBe(true);
        expect(isNanoId({ text: "abc", length: 3, alphabet: "" })).toBe(false);
        expect(isNanoId({ text: "😀a", length: 2, alphabet: "😀a" })).toBe(
            true,
        );
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isNanoId("")).toBe(false);
        expect(isNanoId("👨‍👩‍👧")).toBe(false);
        expect(isNanoId("e\u0301")).toBe(false);
        expect(isNanoId("مرحبا")).toBe(false);
        expect(isNanoId("你好")).toBe(false);
        expect(isNanoId(`${"A".repeat(19)}\r\n`)).toBe(false);
        expect(isNanoId("\uD800")).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "abab",
            length: 4,
            alphabet: "ab",
        });
        expect(isNanoId(input)).toBe(true);
        expect(input).toEqual({ text: "abab", length: 4, alphabet: "ab" });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(
            isNanoId({ text: `${"A".repeat(99_999)}!`, length: 100_000 }),
        ).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
