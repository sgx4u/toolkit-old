import { describe, expect, it } from "vitest";
import { calculateTieredAmount } from "./calculate-tiered-amount.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

const tiers = [
    { upTo: 1000, unitPrice: "0.5" },
    { upTo: 5000, unitPrice: "0.25", flatFee: 100 },
    { unitPrice: "0.1" },
];

/** A repeatable random number below `limit`. */
function createRandom(): (limit: number) => number {
    let seed = 7;

    return (limit) => {
        seed = (seed * 48271) % 2147483647;

        return Math.floor((seed / 2147483647) * limit);
    };
}

describe("calculateTieredAmount", () => {
    it("prices each unit by its tier when graduated", () => {
        expect(
            calculateTieredAmount({
                quantity: 1500,
                currency: "usd",
                mode: "graduated",
                tiers,
            }),
        ).toEqual({
            total: usd(725),
            tiers: [
                { tier: 0, quantity: 1000, amount: usd(500) },
                { tier: 1, quantity: 500, amount: usd(225) },
            ],
        });
        expect(
            calculateTieredAmount({
                quantity: 1000,
                currency: "USD",
                mode: "graduated",
                tiers,
            }).total,
        ).toEqual(usd(500));
        expect(
            calculateTieredAmount({
                quantity: 6000,
                currency: "USD",
                mode: "graduated",
                tiers,
            }).total,
        ).toEqual(usd(1700));
    });

    it("prices all units by one tier in volume mode", () => {
        expect(
            calculateTieredAmount({
                quantity: 1001,
                currency: "USD",
                mode: "volume",
                tiers,
            }),
        ).toEqual({
            total: usd(350),
            tiers: [{ tier: 1, quantity: 1001, amount: usd(350) }],
        });
        expect(
            calculateTieredAmount({
                quantity: 1000,
                currency: "USD",
                mode: "volume",
                tiers,
            }).total,
        ).toEqual(usd(500));
    });

    it("gives nothing for a quantity of 0", () => {
        expect(
            calculateTieredAmount({
                quantity: 0,
                currency: "USD",
                mode: "volume",
                tiers,
            }),
        ).toEqual({ total: usd(0), tiers: [] });
    });

    it("rounds the exact total once, so the tiers add up", () => {
        const result = calculateTieredAmount({
            quantity: 3,
            currency: "USD",
            mode: "graduated",
            tiers: [
                { upTo: 1, unitPrice: "0.4" },
                { upTo: 2, unitPrice: "0.4" },
                { unitPrice: "0.4" },
            ],
        });

        expect(result.total).toEqual(usd(1));
        expect(result.tiers.map((tier) => tier.amount.amount)).toEqual([
            0, 1, 0,
        ]);
    });

    it("refuses bad tiers and quantities", () => {
        for (const bad of [
            [],
            [{ unitPrice: 1 }, { unitPrice: 1 }],
            [
                { upTo: 5, unitPrice: 1 },
                { upTo: 5, unitPrice: 1 },
            ],
            [{ upTo: 0, unitPrice: 1 }],
            [{ upTo: 1, unitPrice: 1 }],
            [{ unitPrice: -1 }],
        ]) {
            expect(() =>
                calculateTieredAmount({
                    quantity: 2,
                    currency: "USD",
                    mode: "graduated",
                    tiers: bad,
                }),
            ).toThrow(RangeError);
        }
        expect(() =>
            calculateTieredAmount({
                quantity: -1,
                currency: "USD",
                mode: "volume",
                tiers,
            }),
        ).toThrow("quantity must be");
    });

    it("refuses a bad price of a tier it does not use", () => {
        for (const [quantity, unitPrice] of [
            [1, -1],
            [0, "abc"],
        ] as const) {
            expect(() =>
                calculateTieredAmount({
                    quantity,
                    currency: "USD",
                    mode: "graduated",
                    tiers: [{ upTo: 5, unitPrice: 1 }, { unitPrice }],
                }),
            ).toThrow("unitPrice must be");
        }
    });

    it("has tiers that add up to the total for random quantities", () => {
        const random = createRandom();
        for (let round = 0; round < 1000; round += 1) {
            const result = calculateTieredAmount({
                quantity: random(100_000) / 8,
                currency: "USD",
                mode: "graduated",
                tiers,
            });
            let sum = 0;
            for (const tier of result.tiers) sum += tier.amount.amount;

            expect(sum).toBe(result.total.amount);
        }
    });
});
