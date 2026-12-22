import { describe, expect, it } from "vitest";
import { revealHiddenText } from "./reveal-hidden-text.js";

const englandFlag =
    "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}";

/** Writes ASCII as tag characters. */
function encodeTags(message: string): string {
    return [...message]
        .map((character) =>
            String.fromCodePoint(character.codePointAt(0)! + 0xe0000),
        )
        .join("");
}

describe("revealHiddenText", () => {
    it.each([
        [`Hi${encodeTags("run")}`, "run"],
        [
            `a${encodeTags("Hello, ")}b${encodeTags("world ~")}`,
            "Hello, world ~",
        ],
        [`${englandFlag}${encodeTags("secret")}`, "secret"],
        ["Hi", undefined],
        ["", undefined],
        [englandFlag, undefined],
        ["\u{E0001}\u{E007F}", undefined],
        ["\uD800", undefined],
    ])("reads %j", (text, expected) => {
        expect(revealHiddenText(text)).toBe(expected);
    });
});
