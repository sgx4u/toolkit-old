import { describe, expect, it } from "vitest";
import { findHiddenCharacters } from "./find-hidden-characters.js";

describe("findHiddenCharacters", () => {
    it.each([
        ["a\u{E0041}", "tag"],
        ["a\u200B", "invisible"],
        ["a\u00AD", "invisible"],
        ["a\u2060", "invisible"],
        ["\uFEFFa", "invisible"],
        ["a\u200D", "invisible"],
        ["a\u200Db", "invisible"],
        ["\u0628\u200Ca", "invisible"],
        ["a\u202Eb", "bidi"],
        ["a\u2067b", "bidi"],
        ["a\u200Eb", "bidi"],
        ["a\uFE0F", "variation-selector"],
        ["a\u{E0100}", "variation-selector"],
        ["a\u180B", "variation-selector"],
        ["+\u{E0100}", "variation-selector"],
        ["1\uFE0F", "variation-selector"],
        ["\u2764\uFE0F\uFE0F", "variation-selector"],
        ["a\u0000", "control"],
        ["a\u001B", "control"],
        ["a\u0085", "control"],
        ["\u3164", "blank"],
        ["\u2800", "blank"],
        ["\uFFA0", "blank"],
    ])("lists one character of %j as %s", (text, kind) => {
        const found = findHiddenCharacters(text);

        expect(found.map((character) => character.kind)).toEqual([kind]);
    });

    it.each([
        "",
        "plain text,\twith\r\nlines",
        "👨‍👩‍👧‍👦",
        "👩🏽‍💻",
        "🏳️‍🌈",
        "❤️ ©︎ 1️⃣ #️⃣",
        "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",
        "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}",
        "\u{1F3F4}\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}",
        "می\u200Cخواهم",
        "\u0928\u092E\u0938\u094D\u200Dते",
        "\u0D23\u0D4D\u200D ",
        "שלום \u200Fabc\u200E",
        "\u845B\u{E0100}",
        "\u2229\uFE00",
        "\u1820\u180B",
        "a\u00A0b\u3000c",
    ])("allows the ordinary use in %j", (text) => {
        expect(findHiddenCharacters(text)).toEqual([]);
    });

    it("gives the place, the code point and the name", () => {
        expect(findHiddenCharacters("😀\u200B\u{E0041}")).toEqual([
            {
                kind: "invisible",
                index: 2,
                length: 1,
                codePoint: 0x200b,
                name: "ZERO WIDTH SPACE",
            },
            { kind: "tag", index: 3, length: 2, codePoint: 0xe0041 },
        ]);
    });

    it("keeps to the kinds asked for", () => {
        const text = Object.freeze("a\u200B\u0000");
        const kinds = Object.freeze(["control"]) as "control"[];

        expect(findHiddenCharacters({ text, kinds })).toEqual([
            {
                kind: "control",
                index: 2,
                length: 1,
                codePoint: 0,
                name: "NULL",
            },
        ]);
        expect(findHiddenCharacters({ text, kinds: [] })).toEqual([]);
    });
});
