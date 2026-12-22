import { describe, expect, it } from "vitest";
import { countProseWords, splitSentenceTexts } from "./prose.util.js";

describe("splitSentenceTexts", () => {
    it("splits and trims sentences", () => {
        expect(splitSentenceTexts("Hello. World.", undefined).length).toBe(2);
        expect(splitSentenceTexts("", undefined)).toEqual([]);
        expect(splitSentenceTexts("   ", undefined)).toEqual([]);
    });
});

describe("countProseWords", () => {
    it("counts word-like segments", () => {
        expect(countProseWords("foo bar", undefined)).toBe(2);
        expect(countProseWords("", undefined)).toBe(0);
        expect(countProseWords("👨‍👩‍👧", undefined)).toBe(0);
    });
});
