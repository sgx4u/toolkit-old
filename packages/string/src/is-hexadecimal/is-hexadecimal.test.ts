import { describe, expect, it } from "vitest";
import { isHexadecimal } from "./is-hexadecimal.js";

describe("isHexadecimal", () => {
    it("matches every documented example", () => {
        expect(isHexadecimal("deadBEEF")).toBe(true);
        expect(isHexadecimal("")).toBe(false);
        expect(isHexadecimal("0x1")).toBe(false);
    });

    it("covers emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isHexadecimal("👨‍👩‍👧")).toBe(false);
        expect(isHexadecimal("e\u0301")).toBe(false);
        expect(isHexadecimal("مرحبا")).toBe(false);
        expect(isHexadecimal("你好")).toBe(false);
        expect(isHexadecimal("ab\r\n")).toBe(false);
        expect(isHexadecimal("\uD800")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isHexadecimal(`${"a".repeat(100_000)}g`)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
