import { describe, expect, it } from "vitest";
import { spellNumber } from "../spell-number/spell-number.js";
import { parseNumberWords } from "./parse-number-words.js";

describe("parseNumberWords", () => {
    it.each([
        ["zero", 0],
        ["minus zero", 0],
        ["minus three", -3],
        ["TWENTY ONE", 21],
        ["twenty-first", 21],
        ["thirtieth", 30],
        ["one hundred and twenty-three", 123],
        ["Twenty First", 21],
        ["hundred", 100],
        ["fifteen hundred", 1500],
        ["thousand", 1000],
        ["one thousandth", 1000],
        ["two lakh fifty thousand", 250_000],
        ["one lakh crore", 1_000_000_000_000],
        ["one crore twenty lakh five", 12_000_005],
        ["five hundred thousand", 500_000],
        ["one million two hundred thousand", 1_200_000],
        ["point five", 0.5],
        ["minus one point five", -1.5],
        ["one point two five", 1.25],
    ])("reads %j", (text, expected) => {
        expect(parseNumberWords(text)).toBe(expected);
    });

    it.each([
        "",
        "  ",
        "and",
        "and five",
        "foo",
        "five apples",
        "one two",
        "twenty thirty",
        "twenty zero",
        "one hundred hundred",
        "one thousand two thousand",
        "one million thousand",
        "twentieth one",
        "minus",
        "one point",
        "one point ten",
        "first point five",
        "one decillion",
    ])("gives undefined for %j", (text) => {
        expect(parseNumberWords(text)).toBeUndefined();
    });

    it.each([0, 7, 19, 40, 101, 999, 1001, 120_045, 9_876_543_210])(
        "reads back what spellNumber writes for %d",
        (count) => {
            for (const system of ["international", "indian"] as const) {
                for (const ordinal of [false, true]) {
                    const words = spellNumber({ count, system, ordinal });
                    expect(parseNumberWords(words!)).toBe(count);
                }
            }
        },
    );
});
