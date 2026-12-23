import { describe, expect, it } from "vitest";
import { createAmortizationSchedule } from "./create-amortization-schedule.js";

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

describe("createAmortizationSchedule", () => {
    it("matches the IPMT examples of Excel", () => {
        // https://support.microsoft.com/en-us/office/ipmt-function-5cce0ad6-8402-4a41-8d29-61a0b054cb6f
        expect(
            createAmortizationSchedule({
                principal: usd(800000),
                rate: 10,
                payments: 36,
            })[0]?.interest,
        ).toEqual(usd(6667));
        expect(
            createAmortizationSchedule({
                principal: usd(800000),
                rate: 10,
                payments: 3,
                paymentsPerYear: 1,
            })[2]?.interest,
        ).toEqual(usd(29245));
    });

    it("ends at exactly zero with parts that add up, for random loans", () => {
        const random = createRandom();
        for (let round = 0; round < 500; round += 1) {
            const principal = random(100_000_000);
            const rows = createAmortizationSchedule({
                principal: usd(principal),
                rate: random(4000) / 100,
                payments: 1 + random(360),
                mode: (["halfExpand", "ceil", "floor"] as const)[random(3)]!,
            });

            expect(total(rows.map((row) => row.principal))).toBe(principal);
            expect(rows.at(-1)?.balance.amount).toBe(0);
            for (const row of rows) {
                expect(row.payment.amount).toBe(
                    row.interest.amount + row.principal.amount,
                );
                expect(row.principal.amount).toBeGreaterThanOrEqual(0);
                expect(row.balance.amount).toBeGreaterThanOrEqual(0);
            }
        }
    });

    it("handles a loan too small for its payments", () => {
        expect(
            createAmortizationSchedule({
                principal: usd(1),
                rate: 0,
                payments: 3,
            }).map((row) => row.payment.amount),
        ).toEqual([0, 0, 1]);
        expect(
            createAmortizationSchedule({
                principal: usd(2),
                rate: 0,
                payments: 3,
            }).map((row) => row.payment.amount),
        ).toEqual([1, 1, 0]);
    });

    it("refuses what calculateLoanPayment refuses", () => {
        expect(() =>
            createAmortizationSchedule({
                principal: usd(1),
                rate: 1,
                payments: 0,
            }),
        ).toThrow("payments must be");
    });
});
