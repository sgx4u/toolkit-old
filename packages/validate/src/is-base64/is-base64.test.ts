import { describe, expect, it } from "vitest";
import { isBase64 } from "./is-base64.js";

describe("isBase64", () => {
    it("matches every documented example", () => {
        expect(isBase64("YQ==")).toBe(true);
        expect(isBase64("YQ")).toBe(true);
        expect(isBase64({ text: "YQ", padding: "required" })).toBe(false);
        expect(isBase64({ text: "YQ", urlSafe: true, padding: "none" })).toBe(
            true,
        );
        expect(isBase64("$$$")).toBe(false);
    });

    it.each([
        { text: "AAAAA", options: {}, expected: false },
        {
            text: "YQ",
            options: { padding: "optional" as const },
            expected: true,
        },
        {
            text: "YWJj",
            options: { padding: "required" as const },
            expected: true,
        },
        { text: "YQ=", options: {}, expected: false },
        { text: "YQ=A", options: {}, expected: false },
        { text: "Y===", options: {}, expected: false },
        { text: "YWI=", options: {}, expected: true },
        { text: "", options: {}, expected: true },
        {
            text: "YQ==",
            options: { padding: "none" as const },
            expected: false,
        },
        { text: "a", options: { padding: "none" as const }, expected: false },
        {
            text: "-_+/",
            options: { urlSafe: true, padding: "none" as const },
            expected: false,
        },
        {
            text: "-_",
            options: { urlSafe: true, padding: "none" as const },
            expected: true,
        },
        { text: "+/", options: {}, expected: true },
    ])("returns $expected for $text", ({ text, options, expected }) => {
        expect(isBase64({ text, ...options })).toBe(expected);
    });

    it("covers emoji, combining marks, CRLF and a lone surrogate", () => {
        expect(isBase64("👨‍👩‍👧")).toBe(false);
        expect(isBase64("e\u0301")).toBe(false);
        expect(isBase64("مرحبا")).toBe(false);
        expect(isBase64("你好")).toBe(false);
        expect(isBase64("YQ==\r\n")).toBe(false);
        expect(isBase64("\uD800")).toBe(false);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "YQ",
            urlSafe: true,
            padding: "none" as const,
        });
        expect(isBase64(input)).toBe(true);
        expect(input).toEqual({
            text: "YQ",
            urlSafe: true,
            padding: "none",
        });
    });

    it("finishes a long hostile input quickly", () => {
        const started = Date.now();
        expect(isBase64(`${"A".repeat(100_000)}!`)).toBe(false);
        expect(Date.now() - started).toBeLessThan(1000);
    });
});
