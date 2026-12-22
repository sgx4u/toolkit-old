import { describe, expect, it } from "vitest";
import { parseCurrency } from "./parse-currency.js";

describe("parseCurrency", () => {
    it.each([
        ["$1,234.50", 1234.5],
        ["-$5.00", -5],
        ["$-5", -5],
        ["($20)", -20],
        ["USD 100", 100],
        ["100 USD", 100],
        ["US$5", 5],
        ["Rs. 500", 500],
        ["Rs.500", 500],
        ["$.5", 0.5],
        ["+$3", 3],
        ["42", 42],
        ["$1.2M", 1_200_000],
        ["$3B", 3e9],
        ["1.5k", 1500],
        ["₹5 lakh", 500_000],
        ["₹2 Cr", 2e7],
        ["-$1.5M USD", -1_500_000],
        ["($2k)", -2000],
        ["5 Kč", 5],
        ["1.2MUSD", 1_200_000],
        ["$1.2M€", 1_200_000],
        ["5 KWD", 5],
        ["500 K", 500],
        ["5 T$", 5],
        ["5 BN$", 5],
        ["2 k", 2000],
        ["2K USD", 2000],
        ["5 M$", 5_000_000],
        ["1.5M£", 1_500_000],
        ["5K$", 5000],
        ["2k₺", 2000],
        ["$1.2 K", 1200],
        ["1.2 K USD", 1200],
        ["-500 K", -500],
        ["$1.5MM", 1_500_000],
        ["1.5 MM USD", 1_500_000],
        ["$1.5MM€", 1_500_000],
        ["5 F CFA", 5],
        ["5 $US", 5],
        ["5 euros", 5],
    ])("reads %j", (text, value) => {
        expect(parseCurrency(text)).toBe(value);
    });

    it.each([
        ["de", "1.234,50 €", 1234.5],
        ["de", "1,2 Mio. €", 1_200_000],
        ["de", "1,2 Mio.€", 1_200_000],
        ["de-CH", "CHF 1’000.50", 1000.5],
        ["en-IN", "₹10L", 1_000_000],
        ["ja", "1.5万円", 15_000],
        ["de", "-1.234,50 €", -1234.5],
        ["en-IN", "₹1,00,000", 100000],
        ["de-CH", "CHF-5.00", -5],
        ["ca", "1.234,00 KM", 1234],
        ["es-US", "$1.2 K", 1200],
        ["ro", "1,2 K USD", 1200],
        ["ar-EG", "\u061c-\u0661\u066b\u0665 ج.م.\u200f", -1.5],
    ])("reads the %s form", (locale, text, value) => {
        expect(parseCurrency({ text, locale })).toBe(value);
    });

    it("never multiplies what Intl writes for a currency", () => {
        for (const locale of ["en", "de", "hu", "ar-EG", "ja"]) {
            for (const currency of Intl.supportedValuesOf("currency")) {
                const text = new Intl.NumberFormat(locale, {
                    style: "currency",
                    currency,
                    currencyDisplay: "narrowSymbol",
                }).format(1234);
                const value = parseCurrency({ text, locale });
                expect([text, value ?? 1234]).toEqual([text, 1234]);
            }
        }
    });

    it("never multiplies what Intl writes in any locale", () => {
        const wrong: string[] = [];
        for (const locale of listLocales()) {
            for (const currency of ["USD", "EUR", "BAM", "INR", "MMK"]) {
                for (const currencyDisplay of [
                    "symbol",
                    "narrowSymbol",
                ] as const) {
                    const text = new Intl.NumberFormat(locale, {
                        style: "currency",
                        currency,
                        currencyDisplay,
                    }).format(1234);
                    const value = parseCurrency({ text, locale });
                    if (value !== undefined && value !== 1234) {
                        wrong.push(`${locale} ${text} ${value}`);
                    }
                }
            }
        }
        expect(wrong).toEqual([]);
    }, 60_000);

    it.each([
        "",
        "$",
        "abc",
        "total: 5 dollars",
        "-$-5",
        "5 - 6",
        "$1.2.3",
        "1,50 €",
        "$5 mil",
        "$5mil",
        "5 mil €",
        "5 mil€",
        "US$ 2G",
        "$1.5mm",
        "about $5",
        "elfu 5",
    ])("refuses %j", (text) => {
        expect(parseCurrency(text)).toBeUndefined();
    });
});

/** Every language of two or three letters that the runtime formats. */
function listLocales(): string[] {
    const letters = [..."abcdefghijklmnopqrstuvwxyz"];
    const pairs = letters.flatMap((first) =>
        letters.map((second) => first + second),
    );
    const codes = pairs.flatMap((pair) => [
        pair,
        ...letters.map((third) => pair + third),
    ]);

    return Intl.NumberFormat.supportedLocalesOf(codes);
}
