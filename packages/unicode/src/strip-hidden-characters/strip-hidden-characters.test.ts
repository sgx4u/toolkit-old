import { describe, expect, it } from "vitest";
import { stripHiddenCharacters } from "./strip-hidden-characters.js";

describe("stripHiddenCharacters", () => {
    it.each([
        ["pay\u200Bpal", "paypal"],
        ["\u{E0041}a\u{E0042}", "a"],
        ["👨‍👩‍👧\u200B", "👨‍👩‍👧"],
        ["😀\u200B\uFE0F", "😀"],
        ["plain", "plain"],
        ["", ""],
        ["\uD800\u200B", "\uD800"],
    ])("cleans %j", (text, expected) => {
        expect(stripHiddenCharacters(text)).toBe(expected);
    });

    it("removes only the kinds asked for", () => {
        expect(
            stripHiddenCharacters({
                text: "a\u200B\u202Eb",
                kinds: ["bidi"],
            }),
        ).toBe("a\u200Bb");
    });
});
