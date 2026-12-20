import { describe, expect, it } from "vitest";
import { dedent } from "./dedent.js";

describe("dedent", () => {
    it("drops the common indent and the outer newlines", () => {
        expect(dedent("\n  a\n    b\n")).toBe("a\n  b");
        expect(dedent("  a\n  b")).toBe("a\nb");
        expect(dedent("\r\n\ta\r\n\tb\r\n")).toBe("a\r\nb");
        expect(dedent("\ta\n    b")).toBe("\ta\n    b");
        expect(dedent("")).toBe("");
    });

    it.each([
        { input: "👨‍👩‍👧", expected: "👨\u200d👩\u200d👧" },
        { input: "e\u0301", expected: "e\u0301" },
        { input: "\uD800", expected: "\uD800" },
        { input: "مرحبا", expected: "مرحبا" },
        { input: "你好", expected: "你好" },
        { input: "\r\n  a\r\n\r\n  b\r\n", expected: "a\r\n\r\nb" },
        { input: "\r  a\r  b\r", expected: "a\rb" },
        { input: "\n    a\n    b\n    ", expected: "a\nb" },
        { input: "\n\ta\n\t\t", expected: "a" },
        { input: "\r\n  a\r\n  ", expected: "a" },
        { input: "\n  a\r  ", expected: "a" },
        { input: "\n  a\n\n  ", expected: "a\n" },
        { input: "a\n \t", expected: "a" },
        { input: "   ", expected: "" },
        { input: "  a  ", expected: "a  " },
    ])("handles a line-ending case", ({ input, expected }) => {
        expect(dedent(input)).toBe(expected);
    });

    it("finishes a long indented block in well under one second", () => {
        const start = performance.now();
        expect(dedent("  a\n".repeat(25_000)).startsWith("a\n")).toBe(true);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
