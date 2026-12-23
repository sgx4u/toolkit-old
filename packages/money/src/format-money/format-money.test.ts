import { describe, expect, it } from "vitest";
import { formatMoney } from "./format-money.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("formatMoney", () => {
    it("writes the ISO digits for the locale", () => {
        expect(formatMoney({ money: usd(123450) })).toEqual("$1,234.50");
        expect(
            formatMoney({
                money: { amount: 123450, currency: "EUR" },
                locale: "de-DE",
            }),
        ).toEqual("1.234,50\u00a0€");
        expect(
            formatMoney({ money: { amount: 100, currency: "HUF" } }),
        ).toEqual("HUF\u00a01.00");
        expect(
            formatMoney({ money: { amount: 500, currency: "JPY" } }),
        ).toEqual("¥500");
        expect(
            formatMoney({ money: usd(500), currencyDisplay: "name" }),
        ).toEqual("5.00 US dollars");
        expect(formatMoney({ money: usd(Number.MAX_SAFE_INTEGER) })).toEqual(
            "$90,071,992,547,409.91",
        );
    });

    it("refuses a bad locale", () => {
        expect(() => formatMoney({ money: usd(1), locale: "en_US" })).toThrow(
            "formatMoney: locale must be",
        );
    });
});
