import { describe, expect, it } from "vitest";
import { isKebabCase } from "./is-kebab-case.js";

describe("isKebabCase", () => {
    it("matches every example", () => {
        expect(isKebabCase("xml-http-request")).toBe(true);
        expect(isKebabCase("fooBar")).toBe(false);
        expect(isKebabCase("foo")).toBe(true);
    });

    it("accepts the kebab-case conversion", () => {
        expect(isKebabCase("h1")).toBe(true);
        expect(isKebabCase("h-1")).toBe(true);
        expect(isKebabCase("")).toBe(false);
    });

    it("handles emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(isKebabCase("👨‍👩‍👧")).toBe(true);
        expect(isKebabCase("e\u0301")).toBe(true);
        expect(isKebabCase("foo\r\nbar")).toBe(false);
        expect(isKebabCase("\uD800a")).toBe(false);
        expect(isKebabCase("مرحبا")).toBe(true);
        expect(isKebabCase("你好")).toBe(true);
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "a-".repeat(50_000);
        const started = Date.now();
        expect(isKebabCase(hostile)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
