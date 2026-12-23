import { describe, expect, it } from "vitest";
import { allocateMoney } from "./allocate-money.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

/** A repeatable random number below `limit`. */
function createRandom(): (limit: number) => number {
    let seed = 1;

    return (limit) => {
        seed = (seed * 48271) % 2147483647;

        return Math.floor((seed / 2147483647) * limit);
    };
}

const total = (values: { amount: number }[]) =>
    values.reduce((sum, { amount }) => sum + amount, 0);

describe("allocateMoney", () => {
    it("gives the units left over to the largest fractions", () => {
        expect(allocateMoney({ money: usd(10), ratios: [1, 99] })).toEqual([
            usd(0),
            usd(10),
        ]);
        expect(allocateMoney({ money: usd(100), ratios: [1, 1, 1] })).toEqual([
            usd(34),
            usd(33),
            usd(33),
        ]);
        expect(
            allocateMoney({ money: usd(-100), ratios: [1, 0, 1, 1] }),
        ).toEqual([usd(-34), usd(0), usd(-33), usd(-33)]);
    });

    it("makes parts that add up to the total for random inputs", () => {
        const random = createRandom();
        for (let round = 0; round < 2000; round += 1) {
            const amount = random(2_000_000) - 1_000_000;
            const ratios = Array.from(
                { length: 1 + random(8) },
                () => random(100) / 4,
            );
            ratios[0]! += 1;

            expect(total(allocateMoney({ money: usd(amount), ratios }))).toBe(
                amount,
            );
        }
    });

    it("refuses bad ratios", () => {
        for (const ratios of [[], [0, 0], [-1, 2], [Number.NaN], [Infinity]]) {
            expect(() => allocateMoney({ money: usd(1), ratios })).toThrow(
                "allocateMoney: ratios must be",
            );
        }
    });
});
