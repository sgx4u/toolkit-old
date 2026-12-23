import { describe, expect, it } from "vitest";
import { findClosestMatch } from "./find-closest-match.js";

describe("findClosestMatch", () => {
    it("picks the highest score and the earlier tie", () => {
        expect(
            findClosestMatch({ text: "cat", candidates: ["car", "dog"] })?.text,
        ).toBe("car");
        expect(
            findClosestMatch({ text: "cat", candidates: [] }),
        ).toBeUndefined();
        expect(
            findClosestMatch({ text: "cat", candidates: ["car", "dog"] }),
        ).toEqual({
            text: "car",
            index: 0,
            score: expect.closeTo(0.8222222222222222, 10) as unknown as number,
        });
    });

    it("scores unmatched texts against the first candidate", () => {
        expect(
            findClosestMatch({
                text: "",
                candidates: ["car", "dog", "cat"],
            }),
        ).toEqual({ text: "car", index: 0, score: 0 });
        expect(
            findClosestMatch({
                text: "👨‍👩‍👧",
                candidates: ["car", "dog", "cat"],
            }),
        ).toEqual({ text: "car", index: 0, score: 0 });
        expect(
            findClosestMatch({
                text: "e\u0301",
                candidates: ["car", "dog", "cat"],
            }),
        ).toEqual({ text: "car", index: 0, score: 0 });
        expect(
            findClosestMatch({
                text: "مرحبا",
                candidates: ["car", "dog", "cat"],
            }),
        ).toEqual({ text: "car", index: 0, score: 0 });
        expect(
            findClosestMatch({
                text: "你好",
                candidates: ["car", "dog", "cat"],
            }),
        ).toEqual({ text: "car", index: 0, score: 0 });
        expect(
            findClosestMatch({
                text: "a\r\nb",
                candidates: ["a\r\nb", "ab"],
            })?.text,
        ).toBe("a\r\nb");
        expect(
            findClosestMatch({
                text: "\uD800",
                candidates: ["\uD800", "a"],
            })?.text,
        ).toBe("\uD800");
    });

    it("skips candidates scoring below the minimum", () => {
        expect(
            findClosestMatch({
                text: "apple",
                candidates: ["zzzzz"],
                minimumScore: 0.9,
            }),
        ).toBeUndefined();
        expect(
            findClosestMatch({
                text: "cat",
                candidates: ["car"],
                minimumScore: 0.8222222222222222,
            })?.text,
        ).toBe("car");
    });

    it("uses the chosen algorithm", () => {
        expect(
            findClosestMatch({
                text: "night",
                candidates: ["nacht", "night"],
                algorithm: "dice",
            })?.text,
        ).toBe("night");
        expect(
            findClosestMatch({
                text: "kitten",
                candidates: ["sitting", "kitten"],
                algorithm: "normalized-levenshtein",
            })?.text,
        ).toBe("kitten");
    });

    it("does not change a frozen candidate list", () => {
        const candidates = Object.freeze(["car", "dog"]);
        const input = Object.freeze({ text: "cat", candidates });
        expect(findClosestMatch(input)?.text).toBe("car");
        expect(candidates).toEqual(["car", "dog"]);
    });

    it("finishes a 100,000 character hostile input quickly", () => {
        const text = "a".repeat(100_000);
        const started = Date.now();
        findClosestMatch({ text, candidates: [text, "b"] });
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("ignores case unless told not to", () => {
        const candidates = ["NEWARK", "new york"];
        expect(findClosestMatch({ text: "NEW YORK", candidates })).toEqual({
            text: "new york",
            index: 1,
            score: 1,
        });
        expect(
            findClosestMatch({
                text: "NEW YORK",
                candidates,
                ignoreCase: false,
            })?.text,
        ).toBe("NEWARK");
    });

    it("reads a final sigma as a sigma", () => {
        expect(
            findClosestMatch({ text: "ΟΔΟΣ", candidates: ["οδοσ"] })?.score,
        ).toBe(1);
    });

    it.each([
        ["Zoë", "Zoë".normalize("NFD")],
        ["한글", "한글".normalize("NFD")],
    ])("matches %s written as letters and marks", (text, candidate) => {
        expect(
            findClosestMatch({ text, candidates: ["Zoe", candidate] }),
        ).toEqual({ text: candidate, index: 1, score: 1 });
    });

    it("reads full-width letters and digits as ordinary ones", () => {
        expect(
            findClosestMatch({ text: "abc1", candidates: ["ＡＢＣ１"] })?.score,
        ).toBe(1);
    });
});
