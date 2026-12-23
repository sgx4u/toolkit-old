import { describe, expect, it } from "vitest";
import { formatMoney } from "../format-money/format-money.js";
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
        for (const locale of ["en", "de", "fr", "en-IN", "ar-EG", "ja"]) {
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
});
