import { describe, expect, it } from "vitest";
import { applyDiscounts } from "./apply-discounts.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("applyDiscounts", () => {
    it("applies them in order and reports each", () => {
        expect(
            applyDiscounts({
                money: usd(10000),
                discounts: [{ percent: 10 }, { amount: usd(500) }],
            }),
        ).toEqual({
            total: usd(8500),
            discount: usd(1500),
            discounts: [usd(1000), usd(500)],
        });
        expect(
            applyDiscounts({
                money: usd(100),
                discounts: [{ amount: usd(80) }, { amount: usd(80) }],
            }).discounts,
        ).toEqual([usd(80), usd(20)]);
        expect(
            applyDiscounts({ money: usd(100), discounts: [] }).total,
        ).toEqual(usd(100));
    });

    it("refuses a negative price", () => {
        expect(() =>
            applyDiscounts({ money: usd(-1), discounts: [{ percent: 1 }] }),
        ).toThrow("applyDiscounts: the price to discount");
    });
});
