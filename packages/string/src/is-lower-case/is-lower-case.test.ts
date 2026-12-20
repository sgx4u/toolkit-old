import { describe, expect, it } from "vitest";
import { isLowerCase } from "./is-lower-case.js";

describe("isLowerCase", () => {
    it("matches every example", () => {
        expect(isLowerCase("abc")).toBe(true);
        expect(isLowerCase("ABC")).toBe(false);
        expect(isLowerCase("123")).toBe(false);
    });

    it("requires a cased letter that is already lower", () => {
        expect(isLowerCase("abc123")).toBe(true);
        expect(isLowerCase("")).toBe(false);
    });

    it("handles emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(isLowerCase("👨‍👩‍👧")).toBe(false);
        expect(isLowerCase("e\u0301")).toBe(true);
        expect(isLowerCase("a\r\nb")).toBe(true);
        expect(isLowerCase("\uD800a")).toBe(true);
        expect(isLowerCase("مرحبا")).toBe(false);
        expect(isLowerCase("你好")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "a".repeat(100_000);
        const started = Date.now();
        expect(isLowerCase(hostile)).toBe(true);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
