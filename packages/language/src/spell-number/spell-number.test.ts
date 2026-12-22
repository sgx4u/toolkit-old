import { describe, expect, it } from "vitest";
import { spellNumber } from "./spell-number.js";

describe("spellNumber", () => {
    it("writes English words in the style of the spec", () => {
        expect(spellNumber(123)).toBe("one hundred twenty-three");
        expect(spellNumber(-5)).toBe("minus five");
        expect(spellNumber(0)).toBe("zero");
        expect(spellNumber(21)).toBe("twenty-one");
        expect(spellNumber(20)).toBe("twenty");
        expect(spellNumber(1000)).toBe("one thousand");
        expect(spellNumber({ count: 1123, britishAnd: true })).toBe(
            "one thousand one hundred and twenty-three",
        );
        expect(spellNumber({ count: 123, britishAnd: true })).toBe(
            "one hundred and twenty-three",
        );
        expect(spellNumber({ count: 1001, britishAnd: true })).toBe(
            "one thousand and one",
        );
        expect(spellNumber(1_000_000_000_000n)).toBe("one trillion");
    });

    it("returns undefined when there is no whole-number spelling", () => {
        expect(spellNumber(1.5)).toBeUndefined();
        expect(spellNumber(Number.NaN)).toBeUndefined();
        expect(spellNumber(Number.MAX_SAFE_INTEGER + 1)).toBeUndefined();
        expect(spellNumber(10n ** 36n)).toBeUndefined();
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ count: 7, britishAnd: false });
        expect(spellNumber(input)).toBe("seven");
        expect(input).toEqual({ count: 7, britishAnd: false });
    });
    it("puts British and only before the last 1 to 99", () => {
        expect(spellNumber({ count: 1_001_000, britishAnd: true })).toBe(
            "one million one thousand",
        );
        expect(spellNumber({ count: 1_020_000, britishAnd: true })).toBe(
            "one million twenty thousand",
        );
        expect(spellNumber({ count: 1001, britishAnd: true })).toBe(
            "one thousand and one",
        );
    });
});
