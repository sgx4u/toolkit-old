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
    ])("reads %j", (text, value) => {
        expect(parseCurrency(text)).toBe(value);
    });

    it.each([
        ["de", "1.234,50 €", 1234.5],
        ["de", "-1.234,50 €", -1234.5],
        ["en-IN", "₹1,00,000", 100000],
        ["de-CH", "CHF-5.00", -5],
        ["ar-EG", "\u061c-\u0661\u066b\u0665 ج.م.\u200f", -1.5],
    ])("reads the %s form", (locale, text, value) => {
        expect(parseCurrency({ text, locale })).toBe(value);
    });

    it.each(["", "$", "abc", "total: 5 dollars", "-$-5", "5 - 6", "$1.2.3"])(
        "refuses %j",
        (text) => {
            expect(parseCurrency(text)).toBeUndefined();
        },
    );
});
