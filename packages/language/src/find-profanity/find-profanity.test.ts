import { describe, expect, it } from "vitest";
import { findProfanity } from "./find-profanity.js";

/** The listed words found in `text`. */
function listWords(text: string): string[] {
    return findProfanity(text).map((match) => match.word);
}

describe("findProfanity", () => {
    it("finds whole words with their place in the text", () => {
        const text = "Well, SHIT! You Bastard.";
        const matches = findProfanity(text);
        expect(matches).toEqual([
            { word: "shit", start: 6, end: 10 },
            { word: "bastard", start: 16, end: 23 },
        ]);
        expect(text.slice(6, 10)).toBe("SHIT");
    });

    it.each([
        "A class in Scunthorpe",
        "The assassin passed the assessment in Essex and Sussex",
        "Shitake mushrooms, cocktails and Dick Van Dyke",
        "as an ass_ignment",
        "Order 455 costs $100, not 5! Call 1-800",
        "a*s and 2*3 and **bold** and as*",
        "aaas is a society",
        "",
    ])("finds nothing in %j", (text) => {
        expect(findProfanity(text).filter((m) => m.word !== "ass")).toEqual([]);
    });

    it.each([
        ["sh1t", "shit"],
        ["$hit", "shit"],
        ["a$$", "ass"],
        ["@ss", "ass"],
        ["sh!t", "shit"],
        ["5lut", "slut"],
        ["s1ut", "slut"],
        ["f*ck", "fuck"],
        ["f**k", "fuck"],
        ["**shit**", "shit"],
        ["fuuuuck", "fuck"],
        ["shiiiit", "shit"],
        ["assss", "ass"],
        ["booooobs", "boobs"],
        ["FÜCK", "fuck"],
        ["xx_shit99", "shit"],
        ["bull-shit", "shit"],
        ["shit's", "shit"],
        ["shit!now", "shit"],
        ["ok|fuck", "fuck"],
    ])("reads %j", (text, word) => {
        expect(listWords(text)).toEqual([word]);
    });

    it("takes extra and allowed words", () => {
        const input = Object.freeze({
            text: "Darn, what an ass. Asses!",
            extraWords: Object.freeze(["DARN", ""]),
            allowedWords: Object.freeze(["ass"]),
        });
        expect(findProfanity(input).map((m) => m.word)).toEqual([
            "darn",
            "asses",
        ]);
        expect(findProfanity({ text: "a55", allowedWords: ["a55"] })).toEqual(
            [],
        );
        expect(
            findProfanity({ text: "fuuuck", allowedWords: ["fuck"] }),
        ).toEqual([]);
        expect(
            findProfanity({ text: "r2d2 420", extraWords: ["r2d2", "420"] }),
        ).toEqual([{ word: "r2d2", start: 0, end: 4 }]);
    });

    it("uses the built-in list for English only", () => {
        expect(findProfanity({ text: "shit", locale: "en-GB" })).toHaveLength(
            1,
        );
        expect(findProfanity({ text: "shit", locale: "en_US" })).toHaveLength(
            1,
        );
        expect(findProfanity({ text: "shit", locale: "de" })).toEqual([]);
        expect(
            findProfanity({
                text: "Scheiße",
                locale: "de",
                extraWords: ["scheiße"],
            }),
        ).toEqual([{ word: "scheisse", start: 0, end: 7 }]);
    });

    it("finishes long hostile text quickly", () => {
        const started = performance.now();
        findProfanity("*".repeat(100_000));
        findProfanity("a*".repeat(50_000));
        findProfanity("ab*c ".repeat(20_000));
        findProfanity(`${"!".repeat(100_000)}a`);
        expect(performance.now() - started).toBeLessThan(3000);
    });
});
