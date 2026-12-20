import { describe, expect, it } from "vitest";
import { isCuid2 } from "./is-cuid2.js";

describe("isCuid2", () => {
    it("matches every documented example", () => {
        expect(isCuid2("tz4a98xxat96iws9zmbrgj3a")).toBe(true);
        expect(isCuid2("a".repeat(24))).toBe(true);
        expect(isCuid2("1".repeat(24))).toBe(false);
        expect(isCuid2("Value")).toBe(false);
    });

    it("clamps the length", () => {
        expect(isCuid2({ text: "ab", length: 2 })).toBe(true);
        expect(isCuid2({ text: "ab", length: 2.9 })).toBe(true);
        expect(isCuid2({ text: "ab", length: -1 })).toBe(false);
        expect(isCuid2({ text: "", length: Number.NaN })).toBe(false);
        expect(isCuid2({ text: "a".repeat(24), length: 24 })).toBe(true);
        expect(isCuid2({ text: "a!", length: 2 })).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isCuid2("")).toBe(false);
        expect(isCuid2("👨‍👩‍👧")).toBe(false);
        expect(isCuid2("e\u0301")).toBe(false);
        expect(isCuid2("مرحبا")).toBe(false);
        expect(isCuid2("你好")).toBe(false);
        expect(isCuid2(`${"a".repeat(22)}\r\n`)).toBe(false);
        expect(isCuid2("\uD800")).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "a".repeat(24), length: 24 });
        expect(isCuid2(input)).toBe(true);
        expect(input).toEqual({ text: "a".repeat(24), length: 24 });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isCuid2({ text: "a".repeat(100_000), length: 100_000 })).toBe(
            true,
        );
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
