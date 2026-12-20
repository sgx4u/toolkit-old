import { describe, expect, it } from "vitest";
import { splitSentences } from "./split-sentences.js";

describe("splitSentences", () => {
    it("splits and trims sentences", () => {
        expect(splitSentences("Hello. World.")).toEqual(["Hello.", "World."]);
        expect(splitSentences("")).toEqual([]);
        expect(splitSentences("   ")).toEqual([]);
        expect(splitSentences({ text: "Hello. World.", locale: "en" })).toEqual(
            ["Hello.", "World."],
        );
        expect(
            splitSentences({ text: "Hello. World.", locale: "en_US" }),
        ).toEqual(["Hello.", "World."]);
    });

    it.each([
        { input: "👨‍👩‍👧", expected: ["👨\u200d👩\u200d👧"] },
        { input: "e\u0301", expected: ["e\u0301"] },
        { input: "a\r\nb", expected: ["a", "b"] },
        { input: "\uD800", expected: ["\uD800"] },
        { input: "مرحبا", expected: ["مرحبا"] },
        { input: "你好", expected: ["你好"] },
    ])("returns the exact result for $input", ({ input, expected }) => {
        expect(splitSentences(input)).toEqual(expected);
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "Hello.", locale: "en" });
        expect(splitSentences(input)).toEqual(["Hello."]);
        expect(input).toEqual({ text: "Hello.", locale: "en" });
    });

    it("finishes a long string in well under one second", () => {
        const start = performance.now();
        expect(splitSentences("a. ".repeat(40_000)).length).toBeGreaterThan(0);
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
