import { describe, expect, it } from "vitest";
import { maximumGeneratedLength } from "../constants/limits.constant.js";
import {
    clampGenerated,
    padToLength,
    repeatPad,
    repeatText,
} from "./padding.util.js";

describe("padding", () => {
    it("pads, repeats and clamps generated text", () => {
        expect(padToLength("a", 3, " ", "center", "grapheme")).toBe(" a ");
        expect(padToLength("abcd", 3, " ", "center", "grapheme")).toBe("abcd");
        expect(padToLength("a", 3, "", "end", "grapheme")).toBe("a");
        expect(padToLength("a", 4, ".", "end", "grapheme")).toBe("a...");
        expect(padToLength("a", 4, " ", "start", "grapheme")).toBe("   a");
        expect(repeatPad("xy", 3, "grapheme")).toBe("xyx");
        expect(repeatPad("", 3, "grapheme")).toBe("");
        expect(repeatPad("x", 0, "grapheme")).toBe("");
        expect(repeatText("ab", 2)).toBe("abab");
        expect(repeatText("ab", 0)).toBe("");
        expect(repeatText("", 4)).toBe("");
        expect(clampGenerated("ab")).toBe("ab");
        expect(
            clampGenerated("x".repeat(maximumGeneratedLength + 2)).length,
        ).toBe(maximumGeneratedLength);
    });

    it("clamps a pad string longer than the generated bound", () => {
        const padString = "x".repeat(maximumGeneratedLength + 5);
        expect(repeatText(padString, 1).length).toBe(maximumGeneratedLength);
        expect(padToLength("", 2, padString, "end", "grapheme")).toBe("xx");
        const text = "a".repeat(800_000) + "END";
        expect(
            padToLength(text, 3_000_000, " ", "start", "grapheme").endsWith(
                "END",
            ),
        ).toBe(true);
        expect(
            padToLength(text, 3_000_000, " ", "end", "grapheme").startsWith(
                text,
            ),
        ).toBe(true);
    });

    it("returns a slice when repeat throws", () => {
        const original = String.prototype.repeat;
        String.prototype.repeat = () => {
            throw new Error("refused");
        };
        try {
            expect(repeatText("ab", 2)).toBe("ab");
        } finally {
            String.prototype.repeat = original;
        }
    });
});
