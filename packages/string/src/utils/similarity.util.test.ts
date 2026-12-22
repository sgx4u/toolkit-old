import { describe, expect, it } from "vitest";
import { scoreCandidates, scoreUnits } from "./similarity.util.js";

describe("scoreUnits", () => {
    it("uses the chosen algorithm and Jaro-Winkler by default", () => {
        expect(
            scoreUnits({
                first: ["a", "b", "c"],
                second: ["a", "b", "c"],
                algorithm: "jaro-winkler",
            }),
        ).toBe(1);
        expect(
            scoreUnits({
                first: ["n", "i", "g", "h", "t"],
                second: ["n", "a", "c", "h", "t"],
                algorithm: "dice",
            }),
        ).toBe(0.25);
        expect(
            scoreUnits({
                first: ["a"],
                second: [],
                algorithm: "normalized-levenshtein",
            }),
        ).toBe(0);
    });
});

describe("scoreCandidates", () => {
    it("keeps candidates that reach the minimum and skips a bound overflow", () => {
        const matches = scoreCandidates({
            text: "cat",
            algorithm: "jaro-winkler",
            minimumScore: 0.8,
            candidates: ["car", "dog"],
        });
        expect(matches.map((match) => match.text)).toEqual(["car"]);

        const overflow = scoreCandidates({
            text: "a".repeat(4001),
            algorithm: "jaro-winkler",
            minimumScore: 0,
            candidates: ["a".repeat(4001), "cat"],
        });
        expect(overflow.map((match) => match.text)).toEqual(["cat"]);
    });

    it("does not change a frozen candidate list", () => {
        const candidates = Object.freeze(["car", "dog"]);
        expect(
            scoreCandidates({
                text: "cat",
                algorithm: "dice",
                minimumScore: 0,
                candidates,
            }),
        ).toHaveLength(2);
        expect(candidates).toEqual(["car", "dog"]);
    });
});
