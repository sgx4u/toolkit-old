import { describe, expect, it } from "vitest";
import { parseCompactNumber } from "./parse-compact-number.js";

describe("parseCompactNumber", () => {
    it.each([
        ["1.2K", 1200],
        ["50k", 50_000],
        ["1.1M", 1_100_000],
        ["3 Bn", 3e9],
        ["2T", 2e12],
        ["1.5 million", 1_500_000],
        ["2.5 lakh", 250_000],
        ["2 Cr", 2e7],
        ["2 crores", 2e7],
        ["3 lakhs", 300_000],
        ["3 lacs", 300_000],
        ["3 lakh crore", 3e12],
        [" -1.5k ", -1500],
        ["1,250", 1250],
        ["42", 42],
    ])("reads %j", (text, value) => {
        expect(parseCompactNumber(text)).toBe(value);
    });

    it.each(["", "K", "5 km", "1.2X", "$5k", "1,5K", "1.2.3M", "5 M M"])(
        "refuses %j",
        (text) => {
            expect(parseCompactNumber(text)).toBeUndefined();
        },
    );

    it("reads what Intl compact notation writes", () => {
        const locales = [
            "en",
            "en-IN",
            "de",
            "de-CH",
            "fr",
            "es",
            "it",
            "pt-BR",
            "nl",
            "pl",
            "ru",
            "sv",
            "tr",
            "ja",
            "zh",
            "ko",
            "hi",
            "bn",
            "ar-EG",
        ];
        const values = [
            5, 1000, 1500, 2000, 2500, 3000, 12_000, 1_500_000, 1_500_000_000,
            350_000, 1_200_000, 5_000_000, 25_000_000, 3_000_000_000,
            7_500_000_000_000, -1_200_000,
        ];
        for (const locale of locales) {
            for (const compactDisplay of ["short", "long"] as const) {
                const formatter = new Intl.NumberFormat(locale, {
                    notation: "compact",
                    compactDisplay,
                });
                for (const value of values) {
                    const text = formatter.format(value);
                    // French writes a thousand as a word with no digit.
                    if (!/\p{Nd}/u.test(text)) continue;
                    // Compact notation rounds, so compare with what it shows.
                    const read = parseCompactNumber({ text, locale });
                    expect([
                        locale,
                        text,
                        formatter.format(read ?? NaN),
                    ]).toEqual([locale, text, text]);
                }
            }
        }
    });

    it("has no answer past the number range", () => {
        expect(parseCompactNumber(`1${"0".repeat(308)}M`)).toBeUndefined();
    });
});
