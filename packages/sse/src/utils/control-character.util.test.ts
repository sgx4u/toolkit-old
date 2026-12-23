import { describe, expect, it } from "vitest";
import { hasControlCharacter } from "./control-character.util.js";

describe("hasControlCharacter", () => {
    it.each(["\u0000", "a\u0001b", "a\nb", "a\u001fb", "a\u007f"])(
        "finds one in %j",
        (text) => {
            expect(hasControlCharacter(text)).toBe(true);
        },
    );

    it.each(["", "Bearer abc", "a\tb", "é€"])("finds none in %j", (text) => {
        expect(hasControlCharacter(text)).toBe(false);
    });
});
