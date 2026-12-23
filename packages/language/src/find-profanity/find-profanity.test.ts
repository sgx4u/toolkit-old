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

    it("finds a long word quickly in text written without spaces", () => {
        const word = "\u30d0".repeat(100);
        const started = Date.now();
        const matches = findProfanity({
            text: "\u30d0".repeat(100_000),
            locale: "ja",
            extraWords: [word],
        });
        expect(matches.length).toBeGreaterThan(0);
        expect(Date.now() - started).toBeLessThan(2000);
    });

    it.each([
        "A class in Scunthorpe",
        "The assassin passed the assessment in Essex and Sussex",
        "Shitake mushrooms, cocktails and Dick Van Dyke",
        "Order 455 costs $100, not 5! Call 1-800",
        "a*s and 2*3 and **bold** and as*",
        "aaas is a society",
        "",
    ])("finds nothing in %j", (text) => {
        expect(findProfanity(text)).toEqual([]);
    });

    it("reads an underscore as a space between words", () => {
        expect(listWords("as an ass_ignment")).toEqual(["ass"]);
    });

    it.each([
        "blue tits",
        "a flame retard that retards fire",
        "a fagot of sticks",
        "Boeing 717s and 455s",
    ])("finds no ordinary word or number in %j", (text) => {
        expect(findProfanity(text)).toEqual([]);
    });

    it("lets an allowed name through", () => {
        expect(
            findProfanity({ text: "Kike is here", allowedWords: ["kike"] }),
        ).toEqual([]);
    });

    it.each([
        ["ja", "これはバカです", "バカ", 3],
        ["zh", "他真是傻逼啊", "傻逼", 3],
        ["th", "มึงมันเหี้ยจริง", "เหี้ย", 6],
    ])(
        "finds a word in %s text without spaces",
        (locale, text, word, start) => {
            expect(findProfanity({ text, locale, extraWords: [word] })).toEqual(
                [{ word, start, end: start + word.length }],
            );
            expect(
                findProfanity({
                    text,
                    locale,
                    extraWords: [word],
                    allowedWords: [word],
                }),
            ).toEqual([]);
        },
    );

    it("finds a listed word inside text without spaces", () => {
        expect(listWords("これはshitです")).toEqual(["shit"]);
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
        ).toEqual([{ word: "scheiße", start: 0, end: 7 }]);
    });

    it("finishes long hostile text quickly", () => {
        const started = performance.now();
        findProfanity("*".repeat(100_000));
        findProfanity("a*".repeat(50_000));
        findProfanity("ab*c ".repeat(20_000));
        findProfanity(`${"!".repeat(100_000)}a`);
        findProfanity({
            text: "これはバカです".repeat(15_000),
            extraWords: ["バカ"],
        });
        expect(performance.now() - started).toBeLessThan(3000);
    });

    it("finds decomposed text and reports the caller's entry", () => {
        for (const word of ["ばか", "바보", "ё"]) {
            const text = word.normalize("NFD");
            expect(findProfanity({ text, extraWords: [word] })).toEqual([
                { word, start: 0, end: text.length },
            ]);
        }
        expect(
            findProfanity({ text: "cabron", extraWords: ["Cabrón"] }),
        ).toEqual([{ word: "cabrón", start: 0, end: 6 }]);
    });
});

describe("findProfanity word list", () => {
    it("leaves a plural of a word that is left out", () => {
        expect(findProfanity("pussies and pussy willows")).toEqual([]);
    });
});
