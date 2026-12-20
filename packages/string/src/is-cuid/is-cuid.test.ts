import { describe, expect, it } from "vitest";
import { isCuid } from "./is-cuid.js";

describe("isCuid", () => {
    it("matches every documented example", () => {
        expect(isCuid("cabcdefghijklmnopqrstuvwx")).toBe(true);
        expect(isCuid("abcdefghijklmnopqrstuvwx")).toBe(false);
    });

    it("covers empty text, emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isCuid("")).toBe(false);
        expect(isCuid("👨‍👩‍👧")).toBe(false);
        expect(isCuid("e\u0301")).toBe(false);
        expect(isCuid("مرحبا")).toBe(false);
        expect(isCuid("你好")).toBe(false);
        expect(isCuid("cabcdefghijklmnopqrstuvwx\r\n")).toBe(false);
        expect(isCuid("\uD800")).toBe(false);
        expect(isCuid("cABCDEFGHIJKLMNOPQRSTUVWX")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isCuid(`c${"a".repeat(100_000)}`)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
