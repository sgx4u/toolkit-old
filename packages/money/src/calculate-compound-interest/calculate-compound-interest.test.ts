import { describe, expect, it } from "vitest";
import { calculateCompoundInterest } from "./calculate-compound-interest.js";

const usd = (amount: number) => ({ amount, currency: "USD" });

describe("calculateCompoundInterest", () => {
    it("matches the FV examples of Excel", () => {
        // https://support.microsoft.com/en-us/office/fv-function-2eef9f44-a084-4c61-bdd8-4fe4bb1b71b3
        expect(
            calculateCompoundInterest({
                principal: usd(50000),
                rate: 6,
                years: 10 / 12,
                periodsPerYear: 12,
                deposit: usd(20000),
                isDepositAtStart: true,
            }),
        ).toEqual(usd(258140));
        expect(
            calculateCompoundInterest({
                principal: usd(0),
                rate: 12,
                years: 1,
                periodsPerYear: 12,
                deposit: usd(100000),
            }),
        ).toEqual(usd(1268250));
        expect(
            calculateCompoundInterest({
                principal: usd(0),
                rate: 11,
                years: 35 / 12,
                periodsPerYear: 12,
                deposit: usd(200000),
                isDepositAtStart: true,
            }),
        ).toEqual(usd(8284625));
        expect(
            calculateCompoundInterest({
                principal: usd(100000),
                rate: 6,
                years: 1,
                periodsPerYear: 12,
                deposit: usd(10000),
                isDepositAtStart: true,
            }),
        ).toEqual(usd(230140));
    });

    it("compounds a principal", () => {
        expect(
            calculateCompoundInterest({
                principal: usd(100000),
                rate: 10,
                years: 2,
            }),
        ).toEqual(usd(121000));
        expect(
            calculateCompoundInterest({
                principal: usd(100),
                rate: 0,
                years: 3,
                deposit: usd(5),
            }),
        ).toEqual(usd(115));
        expect(
            calculateCompoundInterest({
                principal: usd(100),
                rate: 5,
                years: 0,
            }),
        ).toEqual(usd(100));
    });

    it("takes months and days written as parts of a year", () => {
        for (const perYear of [12, 365]) {
            for (let count = 1; count <= 5 * perYear; count += 1) {
                expect(() =>
                    calculateCompoundInterest({
                        principal: usd(100),
                        rate: 5,
                        years: count / perYear,
                        periodsPerYear: perYear,
                    }),
                ).not.toThrow();
            }
        }
    });

    it("rounds an exact half up", () => {
        expect(
            calculateCompoundInterest({
                principal: usd(100010),
                rate: 15,
                years: 1,
            }),
        ).toEqual(usd(115012));
    });

    it("works out a very long term in floating point", () => {
        expect(
            calculateCompoundInterest({
                principal: usd(100000),
                rate: 5,
                years: 30,
                periodsPerYear: 365,
                deposit: usd(100),
            }).amount,
        ).toBeGreaterThan(448_000);
    });

    it("refuses", () => {
        const principal = usd(1);
        for (const bad of [
            { rate: -1, years: 1 },
            { rate: Number.NaN, years: 1 },
            { rate: 1, years: -1 },
            { rate: 1, years: 0.5 },
            { rate: 1, years: 1e9 },
            { rate: 1, years: 1, periodsPerYear: 0 },
            { rate: 1000, years: 1000 },
        ]) {
            expect(() =>
                calculateCompoundInterest({ principal, ...bad }),
            ).toThrow(RangeError);
        }
    });
});
