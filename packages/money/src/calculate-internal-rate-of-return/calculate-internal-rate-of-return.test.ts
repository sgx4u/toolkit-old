import { describe, expect, it } from "vitest";
import { calculateInternalRateOfReturn } from "./calculate-internal-rate-of-return.js";

const flow = (amount: number, date: string) => ({
    amount: { amount, currency: "USD" },
    date: new Date(date),
});

describe("calculateInternalRateOfReturn", () => {
    it("matches the XIRR example of Excel", () => {
        // https://support.microsoft.com/en-us/office/xirr-function-de1242ec-6477-445b-b11b-a303ad9adc9d
        const rate = calculateInternalRateOfReturn([
            flow(-1000000, "2008-01-01"),
            flow(275000, "2008-03-01"),
            flow(425000, "2008-10-30"),
            flow(325000, "2009-02-15"),
            flow(275000, "2009-04-01"),
        ]);

        expect(rate).toBeCloseTo(37.3362535, 5);
    });

    it("finds gains, losses and no change, in any order", () => {
        expect(
            calculateInternalRateOfReturn([
                flow(110000, "2026-01-01"),
                flow(-100000, "2025-01-01"),
            ]),
        ).toBeCloseTo(10, 8);
        expect(
            calculateInternalRateOfReturn([
                flow(-100000, "2025-01-01"),
                flow(50000, "2026-01-01"),
            ]),
        ).toBeCloseTo(-50, 8);
        expect(
            calculateInternalRateOfReturn([
                flow(-5, "2025-01-01"),
                flow(5, "2026-01-01"),
            ]),
        ).toBe(0);
    });

    it("handles large rates and long spans", () => {
        expect(
            calculateInternalRateOfReturn([
                flow(-100, "2025-01-01"),
                flow(200, "2025-02-01"),
            ]),
        ).toBeGreaterThan(100_000);
        expect(
            calculateInternalRateOfReturn([
                flow(-100, "1900-01-01"),
                flow(1, "2100-01-01"),
            ]),
        ).toBeCloseTo(-2.27, 1);
    });

    it("has no rate without both signs and two days", () => {
        for (const flows of [
            [],
            [flow(1, "2025-01-01")],
            [flow(1, "2025-01-01"), flow(2, "2026-01-01")],
            [flow(-1, "2025-01-01"), flow(2, "2025-01-01")],
            [flow(-1, "2025-01-01"), flow(1_000_000_000, "2025-01-02")],
        ]) {
            expect(calculateInternalRateOfReturn(flows)).toBeUndefined();
        }
    });

    it("refuses bad flows", () => {
        expect(() => calculateInternalRateOfReturn([flow(1, "nope")])).toThrow(
            "date must be a valid date",
        );
        expect(() =>
            calculateInternalRateOfReturn([flow(1.5, "2025-01-01")]),
        ).toThrow("amount.amount must be");
        expect(() =>
            calculateInternalRateOfReturn(
                Array.from({ length: 10_001 }, () => flow(1, "2025-01-01")),
            ),
        ).toThrow("at most 10000 flows");
    });
});
