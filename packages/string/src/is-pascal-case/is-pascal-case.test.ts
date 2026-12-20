import { describe, expect, it } from "vitest";
import { isPascalCase } from "./is-pascal-case.js";

describe("isPascalCase", () => {
    it("matches every example", () => {
        expect(isPascalCase("FooBar")).toBe(true);
        expect(isPascalCase("fooBar")).toBe(false);
        expect(isPascalCase("XMLHttpRequest")).toBe(true);
    });

    it("accepts pascal case and rejects a lower first letter", () => {
        expect(isPascalCase("XmlHttpRequest")).toBe(true);
        expect(isPascalCase("Sha256")).toBe(true);
        expect(isPascalCase("Foo-Bar")).toBe(false);
        expect(isPascalCase("")).toBe(false);
    });

    it("handles emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(isPascalCase("👨‍👩‍👧")).toBe(false);
        expect(isPascalCase("e\u0301")).toBe(false);
        expect(isPascalCase("Foo\r\nBar")).toBe(false);
        expect(isPascalCase("\uD800A")).toBe(false);
        expect(isPascalCase("مرحبا")).toBe(false);
        expect(isPascalCase("你好")).toBe(false);
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = `A${"-".repeat(99_999)}`;
        const started = Date.now();
        expect(isPascalCase(hostile)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
