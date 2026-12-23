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
        ["500 K", 500_000],
        ["5 lakh$", 500_000],
        ["2 million£", 2_000_000],
        ["1.2bn$", 1.2e9],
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
        ["-500 K", -500_000],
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
        ["de", "500 K", 500],
        ["my", "\u1045\u1040\u1040 K", 500],
        ["en", "500 K", 500_000],
        ["en_US", "500 K", 500_000],
        ["ro", "1,2 K USD", 1200],
        ["ar-EG", "\u061c-\u0661\u066b\u0665 ج.م.\u200f", -1.5],
        ["en-DE", "JP¥1,235", 1235],
        ["en-DE", "€1,234.50", 1234.5],
        ["en-NL", "KWD 1.234", 1.234],
        ["de-AT", "€ 1.234,50", 1234.5],
        ["de-AT", "€ 1 234,50", 1234.5],
        ["fr-CH", "1'234.00 €", 1234],
        ["fr-CH", "12,50 CHF", 12.5],
        ["en-BE", "€1,50", 1.5],
        ["en-BE", "1.234,50 €", 1234.5],
        ["en-BE", "€1.234M", 1_234_000],
        ["pt-CV", "1234$50 \u200b", 1234.5],
        ["es-PE", "S/ 1,234.00", 1234],
        ["es-PA", "B/. 1,234.50", 1234.5],
        ["es-PA", "B/.5", 5],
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

    it("refuses an amount that may be 1000 times too small or large", () => {
        expect(
            parseCurrency({ text: "€1.234", locale: "en-BE" }),
        ).toBeUndefined();
        expect(
            parseCurrency({ text: "1.234", locale: "en-BE" }),
        ).toBeUndefined();
    });

    it("reads what Intl writes for money in locales with a region", () => {
        const wrong: string[] = [];
        for (const locale of listRegionLocales()) {
            for (const [currency, amount] of [
                ["USD", 1234.5],
                ["EUR", 1234.5],
                ["CHF", 1234.5],
                ["JPY", 1235],
                ["KRW", 1235],
                ["KWD", 1.234],
                ["BHD", 1234.567],
                ["TND", -1.234],
            ] as const) {
                for (const currencyDisplay of ["symbol", "code"] as const) {
                    const text = new Intl.NumberFormat(locale, {
                        style: "currency",
                        currency,
                        currencyDisplay,
                    }).format(amount);
                    const value = parseCurrency({ text, locale });
                    if (value !== amount) {
                        wrong.push(`${locale} ${text} ${value}`);
                    }
                }
            }
        }
        expect(wrong).toEqual([]);
    }, 120_000);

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

/** Widely used languages, each with every region that has a name. */
function listRegionLocales(): string[] {
    const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    const names = new Intl.DisplayNames("en", {
        type: "region",
        fallback: "none",
    });
    const regions = letters
        .flatMap((first) => letters.map((second) => first + second))
        .filter((region) => !["AC", "XA", "XB", "ZZ"].includes(region))
        .filter((region) => names.of(region) !== undefined);

    return ["en", "de", "fr", "es", "pt"].flatMap((language) =>
        regions.map((region) => `${language}-${region}`),
    );
}
