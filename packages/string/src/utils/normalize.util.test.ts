import { describe, expect, it } from "vitest";
import { limitMarkRuns, normalizeText } from "./normalize.util.js";

describe("normalizeText", () => {
    it("composes and decomposes text", () => {
        expect(normalizeText("e\u0301", "NFC")).toBe("é");
        expect(normalizeText("é", "NFD")).toBe("e\u0301");
    });

    it("returns the original text when normalize refuses the form", () => {
        const original = String.prototype.normalize;
        String.prototype.normalize = () => {
            throw new Error("refused");
        };
        try {
            expect(normalizeText("abc", "NFC")).toBe("abc");
        } finally {
            String.prototype.normalize = original;
        }
    });
});

describe("limitMarkRuns", () => {
    it("keeps at most 30 marks in a run", () => {
        expect(limitMarkRuns("a" + "\u0301".repeat(40))).toBe(
            "a" + "\u0301".repeat(30),
        );
        expect(limitMarkRuns("a\u0301b")).toBe("a\u0301b");
    });
});
