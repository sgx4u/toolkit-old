import { describe, expect, it } from "vitest";
import { formatMoney } from "../format-money/format-money.js";
import { formatMoneyCompact } from "../format-money-compact/format-money-compact.js";
import { parseMoney } from "./parse-money.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("parseMoney", () => {
    it("reads amounts as they are written", () => {
        expect(parseMoney({ text: "$1,234.50", currency: "usd" })).toEqual(
            usd(123450),
        );
        expect(parseMoney({ text: "($20)", currency: "USD" })).toEqual(
            usd(-2000),
        );
        expect(
            parseMoney({ text: "1.234,50 €", currency: "EUR", locale: "de" }),
        ).toEqual({ amount: 123450, currency: "EUR" });
        expect(
            parseMoney({ text: "₹1,00,000", currency: "INR", locale: "en-IN" })
                ?.amount,
        ).toEqual(10_000_000);
        expect(parseMoney({ text: "¥500", currency: "JPY" })?.amount).toEqual(
            500,
        );
    });

    it("reads back what formatMoney writes", () => {
        for (const locale of [
            "en",
            "de",
            "fr",
            "en-IN",
            "ar-EG",
            "ja",
            "fr-CH",
            "de-AT",
            "en-CH",
        ]) {
            for (const currency of ["USD", "JPY", "KWD", "HUF", "EUR"]) {
                const money = { amount: -1234567, currency };

                expect(
                    parseMoney({
                        text: formatMoney({ money, locale }),
                        currency,
                        locale,
                    }),
                ).toEqual(money);
            }
        }
    });

    it("gives undefined for text it cannot read exactly", () => {
        for (const text of [
            "",
            "abc",
            "$1.234",
            "$1.2.3",
            "$99,999,999,999,999.99",
            "1".repeat(101),
        ]) {
            expect(parseMoney({ text, currency: "USD" })).toBeUndefined();
        }
    });

    it("refuses a bad code", () => {
        expect(() => parseMoney({ text: "1", currency: "$" })).toThrow(
            "parseMoney: currency must be",
        );
    });

    it("reads a compact amount with its full value", () => {
        for (const [text, locale, currency, amount] of [
            ["$1.2K", "en", "USD", 120_000],
            ["5k", "en", "USD", 500_000],
            ["$2M", "en", "USD", 200_000_000],
            ["5 lakh", "en", "INR", 50_000_000],
            ["₹1.2Cr", "en-IN", "INR", 1_200_000_000],
            ["1,2 Mio. $", "de", "USD", 120_000_000],
            ["1.2M€", "en", "EUR", 120_000_000],
            ["$5MM", "en", "USD", 500_000_000],
        ] as const) {
            expect(parseMoney({ text, locale, currency })?.amount).toBe(amount);
        }
        expect(parseMoney({ text: "5 items", currency: "USD" })).toBe(
            undefined,
        );
        expect(parseMoney({ text: "$5 mil", currency: "USD" })).toBe(undefined);
    });

    it("refuses the mark of another currency", () => {
        for (const [text, currency, locale] of [
            ["€5", "USD", "en"],
            ["$5", "EUR", "en"],
            ["5 GBP", "USD", "en"],
            ["5 A$", "USD", "en"],
            ["5 T$", "USD", "en"],
            ["5 kr", "USD", "en"],
            ["€5K", "USD", "en"],
            ["5K €", "USD", "en"],
            ["500 K", "USD", "de"],
            ["1$50", "USD", "pt-PT"],
        ] as const) {
            expect(parseMoney({ text, currency, locale })).toBeUndefined();
        }
    });

    it("counts a shared mark for every currency that has it", () => {
        for (const [text, currencies] of [
            ["$5", ["USD", "CAD", "AUD", "MXN"]],
            ["5 kr", ["SEK", "NOK", "DKK", "ISK"]],
            ["¥5", ["JPY", "CNY"]],
            ["Rs. 5", ["INR", "PKR", "LKR", "NPR"]],
            ["5", ["USD", "EUR", "KWD"]],
            ["usd 5", ["USD"]],
            ["US $ 5", ["USD"]],
        ] as const) {
            for (const currency of currencies) {
                expect(parseMoney({ text, currency })).toBeDefined();
            }
        }
    });

    it("refuses more decimals than are written exactly", () => {
        for (const [text, currency] of [
            ["19.990000000000000001", "USD"],
            ["100.0000000000000000001", "JPY"],
            ["10000000000000.0000001", "USD"],
        ] as const) {
            expect(parseMoney({ text, currency })).toBeUndefined();
        }
        expect(
            parseMoney({ text: "19.990000000000000000", currency: "USD" }),
        ).toEqual(usd(1999));
    });

    it("reads a compact amount in the digits of the locale", () => {
        for (const locale of ["fa", "ar-EG", "ar-SA", "mr", "ne", "my", "as"]) {
            const money = usd(12_000_000);
            const text = formatMoneyCompact({ money, locale });

            expect(parseMoney({ text, currency: "USD", locale })).toEqual(
                money,
            );
        }
    });

    it("takes a mark with a space off as one mark", () => {
        for (const [text, locale, currency, amount] of [
            ["1 k $ US", "fr-CA", "USD", 100_000],
            ["1,2 M F CFA", "fr", "XOF", 1_200_000],
            ["-5 F CFA", "fr", "XOF", -5],
            ["(USD 5)", "en", "USD", -500],
        ] as const) {
            expect(parseMoney({ text, locale, currency })?.amount).toBe(amount);
        }
        // Not a trillion or a billion of `$`, and never the mark `MK`.
        for (const text of ["1 T$", "1 B$", "1 K EUR", "1 M K"]) {
            expect(parseMoney({ text, currency: "USD" })).toBeUndefined();
        }
    });

    it("reads a K of the kyat or of a thousand", () => {
        const read = (text: string, locale: string) =>
            parseMoney({ text, locale, currency: "MMK" })?.amount;

        expect(read("500 K", "de")).toBe(50_000);
        expect(read("500 K", "en")).toBe(50_000_000);
        expect(read("MMK 500 K", "de")).toBe(50_000_000);
    });

    it("reads back codes and digits that Intl does not have", () => {
        for (const [currency, locale] of [
            ["CLF", "en"],
            ["UYW", "en"],
            ["VED", "de"],
            ["IQD", "en-DE"],
            ["IQD", "en-BE"],
            ["XOF", "fa"],
            ["USD", "pt-CV"],
        ] as const) {
            const money = { amount: 12345, currency };
            const text = formatMoney({ money, locale });

            expect(parseMoney({ text, currency, locale })).toEqual(money);
        }
    });

    it("refuses a locale that is not a language tag", () => {
        expect(() =>
            parseMoney({ text: "€1,5", currency: "EUR", locale: "de_DE" }),
        ).toThrow("parseMoney: locale must be");
    });
});
