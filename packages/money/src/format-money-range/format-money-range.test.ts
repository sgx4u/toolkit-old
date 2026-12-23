import { describe, expect, it } from "vitest";
import { formatMoneyRange } from "./format-money-range.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("formatMoneyRange", () => {
    it("writes both ends, or one when equal", () => {
        expect(formatMoneyRange({ from: usd(500), to: usd(1000) })).toEqual(
            "$5.00 – $10.00",
        );
        expect(formatMoneyRange({ from: usd(500), to: usd(500) })).toEqual(
            "$5.00",
        );
    });

    it("refuses ends out of order or mixed", () => {
        expect(() => formatMoneyRange({ from: usd(2), to: usd(1) })).toThrow(
            "to.amount must be at least from.amount",
        );
        expect(() =>
            formatMoneyRange({
                from: usd(1),
                to: { amount: 2, currency: "EUR" },
            }),
        ).toThrow("to.currency must be USD");
    });
});
