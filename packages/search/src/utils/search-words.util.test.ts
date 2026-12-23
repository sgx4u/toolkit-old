import { describe, expect, it } from "vitest";
import {
    foldSearchText,
    isUnspacedWord,
    listFieldTexts,
    listSearchWords,
} from "./search-words.util.js";

describe("search words", () => {
    it("folds case, Latin accents, apostrophes and the final sigma", () => {
        expect(listSearchWords("O'Brien, Café-2")).toEqual([
            "obrien",
            "cafe",
            "2",
        ]);
        expect(listSearchWords("don\u2019t e\u0301 'x'")).toEqual([
            "dont",
            "e",
            "x",
        ]);
        expect(foldSearchText("ΟΔΟΣ")).toBe("οδοσ");
        expect(listSearchWords(" - ")).toEqual([]);
    });

    it("ends a word where a script without spaces meets another", () => {
        expect(listSearchWords("新しいiPhone13を")).toEqual([
            "新しい",
            "iphone13",
            "を",
        ]);
        expect(listSearchWords("ʼ aʼb ＡＢ１")).toEqual(["ab", "ab1"]);
        expect(isUnspacedWord("ʼ")).toBe(false);
    });

    it("knows a script without spaces", () => {
        expect(isUnspacedWord("東京")).toBe(true);
        expect(isUnspacedWord("tokyo")).toBe(false);
    });

    it("reads texts and numbers of a field value", () => {
        expect(listFieldTexts(["a", 2])).toEqual(["a", "2"]);
        expect(listFieldTexts("a")).toEqual(["a"]);
        expect(listFieldTexts(null)).toEqual([]);
        expect(listFieldTexts(undefined)).toEqual([]);
    });
});
