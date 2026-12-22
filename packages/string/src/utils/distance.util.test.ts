import { describe, expect, it } from "vitest";
import {
    damerauLevenshteinDistance,
    diceCoefficient,
    exceedsComparisonBound,
    hammingDistance,
    jaroWinklerSimilarity,
    levenshteinDistance,
    longestCommonSubsequence,
    longestCommonSubstring,
    normalizedLevenshteinSimilarity,
} from "./distance.util.js";

describe("exceedsComparisonBound", () => {
    it("is true only past the cell limit", () => {
        expect(exceedsComparisonBound(2, 2)).toBe(false);
        expect(exceedsComparisonBound(4000, 4000)).toBe(false);
        expect(exceedsComparisonBound(4001, 4001)).toBe(true);
    });
});

describe("levenshteinDistance", () => {
    it("counts edits and shared ends", () => {
        expect(
            levenshteinDistance({
                first: ["k", "i", "t", "t", "e", "n"],
                second: ["s", "i", "t", "t", "i", "n", "g"],
            }),
        ).toBe(3);
        expect(levenshteinDistance({ first: [], second: [] })).toBe(0);
        expect(levenshteinDistance({ first: ["a"], second: ["a", "b"] })).toBe(
            1,
        );
    });
});

describe("damerauLevenshteinDistance", () => {
    it("counts a transposition as one edit", () => {
        expect(
            damerauLevenshteinDistance({
                first: ["a", "b"],
                second: ["b", "a"],
            }),
        ).toBe(1);
        expect(
            damerauLevenshteinDistance({
                first: ["c", "a"],
                second: ["a", "b", "c"],
            }),
        ).toBe(2);
    });
});

describe("hammingDistance", () => {
    it("counts differing positions and refuses different lengths", () => {
        expect(
            hammingDistance({
                first: ["a", "b"],
                second: ["a", "c"],
            }),
        ).toBe(1);
        expect(
            hammingDistance({ first: ["a"], second: ["a", "b"] }),
        ).toBeUndefined();
    });
});

describe("jaroWinklerSimilarity", () => {
    it("scores equal, empty and classic pairs", () => {
        expect(
            jaroWinklerSimilarity({
                first: ["a", "b", "c"],
                second: ["a", "b", "c"],
            }),
        ).toBe(1);
        expect(jaroWinklerSimilarity({ first: [], second: [] })).toBe(1);
        expect(jaroWinklerSimilarity({ first: [], second: ["a"] })).toBe(0);
        expect(
            jaroWinklerSimilarity({
                first: ["M", "A", "R", "T", "H", "A"],
                second: ["M", "A", "R", "H", "T", "A"],
            }),
        ).toBeCloseTo(0.9611, 4);
    });
});

describe("diceCoefficient", () => {
    it("scores bigrams", () => {
        expect(diceCoefficient({ first: [], second: [] })).toBe(1);
        expect(diceCoefficient({ first: ["a"], second: ["a"] })).toBe(1);
        expect(diceCoefficient({ first: ["a"], second: ["b"] })).toBe(0);
        expect(
            diceCoefficient({
                first: ["n", "i", "g", "h", "t"],
                second: ["n", "a", "c", "h", "t"],
            }),
        ).toBe(0.25);
    });
});

describe("normalizedLevenshteinSimilarity", () => {
    it("scores 1 for two empty sequences", () => {
        expect(normalizedLevenshteinSimilarity({ first: [], second: [] })).toBe(
            1,
        );
        expect(
            normalizedLevenshteinSimilarity({ first: ["a"], second: [] }),
        ).toBe(0);
    });
});

describe("longestCommonSubsequence", () => {
    it("keeps the first winning match", () => {
        expect(
            longestCommonSubsequence({
                first: ["a", "b", "c"],
                second: ["a", "c"],
            }),
        ).toBe("ac");
        expect(
            longestCommonSubsequence({
                first: ["A", "G", "G", "T", "A", "B"],
                second: ["G", "X", "T", "X", "A", "Y", "B"],
            }),
        ).toBe("GTAB");
    });
});

describe("longestCommonSubstring", () => {
    it("keeps the first longest run", () => {
        expect(
            longestCommonSubstring({
                first: ["a", "b", "c", "d"],
                second: ["b", "c"],
            }),
        ).toBe("bc");
        expect(
            longestCommonSubstring({
                first: ["a", "b", "x", "c", "d"],
                second: ["c", "d", "x", "a", "b"],
            }),
        ).toBe("ab");
    });
});
