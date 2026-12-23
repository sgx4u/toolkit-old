import { describe, expect, it } from "vitest";
import { applyDiscount } from "./apply-discount.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("applyDiscount", () => {
    it("takes a percentage or an amount, never below zero", () => {
        expect(
            applyDiscount({ money: usd(1999), discount: { percent: 15 } }),
        ).toEqual(usd(1699));
        expect(
            applyDiscount({ money: usd(500), discount: { amount: usd(900) } }),
        ).toEqual(usd(0));
        expect(
            applyDiscount({ money: usd(500), discount: { percent: 100 } }),
        ).toEqual(usd(0));
    });

    it("refuses a bad price or discount", () => {
        for (const percent of [-1, 101, Number.NaN]) {
            expect(() =>
                applyDiscount({ money: usd(1), discount: { percent } }),
            ).toThrow("discount.percent must be");
        }
        expect(() =>
            applyDiscount({ money: usd(-1), discount: { percent: 1 } }),
        ).toThrow("the price to discount must be 0 or more");
        expect(() =>
            applyDiscount({ money: usd(1), discount: { amount: usd(-1) } }),
        ).toThrow("discount.amount.amount must be 0 or more");
        expect(() =>
            applyDiscount({
                money: usd(1),
                discount: { amount: { amount: 1, currency: "EUR" } },
            }),
        ).toThrow("discount.amount.currency must be USD");
    });
});
