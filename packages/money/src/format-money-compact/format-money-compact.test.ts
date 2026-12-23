import { describe, expect, it } from "vitest";
import { formatMoneyCompact } from "./format-money-compact.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("formatMoneyCompact", () => {
    it("shortens large amounts and writes others in full", () => {
        expect(formatMoneyCompact({ money: usd(123456) })).toEqual("$1.2K");
        expect(formatMoneyCompact({ money: usd(-250000000) })).toEqual(
            "-$2.5M",
        );
        expect(formatMoneyCompact({ money: usd(525) })).toEqual("$5.25");
        expect(
            formatMoneyCompact({
                money: { amount: 123456, currency: "EUR" },
                locale: "de",
            }),
        ).toEqual("1.234,56\u00a0€");
    });

    it("refuses a bad locale", () => {
        expect(() =>
            formatMoneyCompact({ money: usd(1), locale: "en_US" }),
        ).toThrow("formatMoneyCompact: locale must be");
    });
});
