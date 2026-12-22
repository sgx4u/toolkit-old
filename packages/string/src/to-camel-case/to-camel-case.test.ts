import { describe, expect, it } from "vitest";
import { toCamelCase } from "./to-camel-case.js";

describe("toCamelCase", () => {
    it("matches every example", () => {
        expect(toCamelCase("foo bar")).toBe("fooBar");
        expect(toCamelCase("XMLHttpRequest")).toBe("xmlHttpRequest");
        expect(toCamelCase("userID")).toBe("userId");
        expect(
            toCamelCase({ text: "userID", keepConsecutiveUppercase: true }),
        ).toBe("userID");
        expect(
            toCamelCase({ text: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("v12");
    });

    it("converts words, acronyms and separators", () => {
        expect(toCamelCase("fooBar")).toBe("fooBar");
        expect(toCamelCase("__typename")).toBe("typename");
        expect(toCamelCase("version2Beta")).toBe("version2Beta");
        expect(toCamelCase("")).toBe("");
        expect(
            toCamelCase({
                text: "foo-BAR",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("fooBAR");
        expect(
            toCamelCase({
                text: "XMLHttpRequest",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("xmlHttpRequest");
        expect(toCamelCase({ text: "I", locale: "tr" })).toBe("ı");
        expect(
            toCamelCase({
                text: "V1...2 a--b 3 c",
                mergeAmbiguousCharacters: true,
            }),
        ).toBe("v12aB3c");
    });

    it("keeps emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(toCamelCase("👨‍👩‍👧")).toBe("👨‍👩‍👧");
        expect(toCamelCase("e\u0301")).toBe("e\u0301");
        expect(toCamelCase("foo\r\nbar")).toBe("fooBar");
        expect(toCamelCase("\uD800a")).toBe("\uD800A");
        expect(toCamelCase("مرحبا")).toBe("مرحبا");
        expect(toCamelCase("你好")).toBe("你好");
    });

    it("ignores a malformed locale", () => {
        expect(toCamelCase({ text: "I", locale: "en_US" })).toBe("i");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "foo bar",
            locale: "en",
            keepConsecutiveUppercase: false,
            mergeAmbiguousCharacters: false,
        });

        expect(toCamelCase(input)).toBe("fooBar");
        expect(input.text).toBe("foo bar");
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = `${"a-".repeat(50_000)}`;
        const started = Date.now();
        expect(toCamelCase(hostile).startsWith("aA")).toBe(true);
        expect(Date.now() - started).toBeLessThan(3000);
    });
});
