import { describe, expect, it } from "vitest";
import { toPascalCase } from "./to-pascal-case.js";

describe("toPascalCase", () => {
    it("matches every example", () => {
        expect(toPascalCase("foo bar")).toBe("FooBar");
        expect(toPascalCase("XMLHttpRequest")).toBe("XmlHttpRequest");
        expect(
            toPascalCase({
                text: "XMLHttpRequest",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("XMLHttpRequest");
    });

    it("converts words and keeps a leading acronym when asked", () => {
        expect(toPascalCase("__typename")).toBe("Typename");
        expect(toPascalCase("")).toBe("");
        expect(toPascalCase({ text: "i", locale: "tr" })).toBe("İ");
        expect(
            toPascalCase({ text: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("V12");
    });

    it("keeps emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(toPascalCase("👨‍👩‍👧")).toBe("👨‍👩‍👧");
        expect(toPascalCase("e\u0301")).toBe("E\u0301");
        expect(toPascalCase("foo\r\nbar")).toBe("FooBar");
        expect(toPascalCase("\uD800a")).toBe("\uD800A");
        expect(toPascalCase("مرحبا")).toBe("مرحبا");
        expect(toPascalCase("你好")).toBe("你好");
    });

    it("ignores a malformed locale", () => {
        expect(toPascalCase({ text: "i", locale: "en_US" })).toBe("I");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "foo bar", locale: "en" });

        expect(toPascalCase(input)).toBe("FooBar");
        expect(input).toEqual({ text: "foo bar", locale: "en" });
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "a-".repeat(50_000);
        const started = Date.now();
        expect(toPascalCase(hostile).startsWith("AA")).toBe(true);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
