import { describe, expect, it } from "vitest";
import { sumLineItems } from "./sum-line-items.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

/** A repeatable random number below `limit`. */
function createRandom(): (limit: number) => number {
    let seed = 7;

    return (limit) => {
        seed = (seed * 48271) % 2147483647;

        return Math.floor((seed / 2147483647) * limit);
    };
}

describe("sumLineItems", () => {
    it("adds tax once for each rate", () => {
        expect(
            sumLineItems({
                lines: [
                    { unitPrice: usd(33), quantity: 1, taxRate: 10 },
                    { unitPrice: usd(33), quantity: 1, taxRate: 10 },
                    { unitPrice: usd(500), quantity: 1.5 },
                ],
            }),
        ).toEqual({
            subtotal: usd(816),
            discount: usd(0),
            net: usd(816),
            tax: usd(7),
            total: usd(823),
            taxes: [
                { rate: 10, net: usd(66), tax: usd(7) },
                { rate: 0, net: usd(750), tax: usd(0) },
            ],
        });
    });

    it("takes discounts off before tax", () => {
        expect(
            sumLineItems({
                lines: [
                    {
                        unitPrice: usd(1000),
                        quantity: 2,
                        taxRate: 19,
                        discount: { percent: 10 },
                    },
                ],
            }),
        ).toEqual({
            subtotal: usd(2000),
            discount: usd(200),
            net: usd(1800),
            tax: usd(342),
            total: usd(2142),
            taxes: [{ rate: 19, net: usd(1800), tax: usd(342) }],
        });
    });

    it("takes the tax out of prices that include it", () => {
        expect(
            sumLineItems({
                lines: [{ unitPrice: usd(11800), quantity: 1, taxRate: 18 }],
                isTaxIncluded: true,
            }),
        ).toEqual({
            subtotal: usd(11800),
            discount: usd(0),
            net: usd(10000),
            tax: usd(1800),
            total: usd(11800),
            taxes: [{ rate: 18, net: usd(10000), tax: usd(1800) }],
        });
    });

    it("gives zeros for no lines with a currency", () => {
        expect(sumLineItems({ lines: [], currency: "USD" }).total).toEqual(
            usd(0),
        );
    });

    it("refuses", () => {
        expect(() => sumLineItems({ lines: [] })).toThrow(
            "sumLineItems: currency must be",
        );
        expect(() =>
            sumLineItems({ lines: [{ unitPrice: usd(1), quantity: -1 }] }),
        ).toThrow("sumLineItems: quantity must be");
        expect(() =>
            sumLineItems({
                lines: [{ unitPrice: usd(1), quantity: 1, taxRate: -1 }],
            }),
        ).toThrow("sumLineItems: taxRate must be");
        expect(() =>
            sumLineItems({
                lines: [
                    {
                        unitPrice: usd(-1),
                        quantity: 1,
                        discount: { percent: 1 },
                    },
                ],
            }),
        ).toThrow("price to discount");
    });

    it("adds up for random lines", () => {
        const random = createRandom();
        for (let round = 0; round < 500; round += 1) {
            const lines = Array.from({ length: 1 + random(6) }, () => ({
                unitPrice: usd(random(100_000)),
                quantity: random(40) / 4,
                taxRate: random(4) * 7,
                discount: { percent: random(101) },
            }));
            for (const isTaxIncluded of [false, true]) {
                const result = sumLineItems({ lines, isTaxIncluded });
                let net = 0;
                let tax = 0;
                for (const rate of result.taxes) {
                    net += rate.net.amount;
                    tax += rate.tax.amount;
                }

                expect([net, tax]).toEqual([
                    result.net.amount,
                    result.tax.amount,
                ]);
                expect(result.net.amount + result.tax.amount).toBe(
                    result.total.amount,
                );
                expect(result.subtotal.amount - result.discount.amount).toBe(
                    isTaxIncluded ? result.total.amount : result.net.amount,
                );
            }
        }
    });
});
