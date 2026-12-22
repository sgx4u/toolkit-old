import { describe, expect, it } from "vitest";
import { toFraction } from "./to-fraction.js";

describe("toFraction", () => {
    it.each([
        [0.75, 3, 4],
        [-0.5, -1, 2],
        [1 / 3, 1, 3],
        [0, 0, 1],
        [5, 5, 1],
        [0.1, 1, 10],
    ])("writes %s", (value, numerator, denominator) => {
        expect(toFraction(value)).toEqual({ numerator, denominator });
    });

    it("limits the denominator", () => {
        expect(toFraction({ value: Math.PI, maximumDenominator: 10 })).toEqual({
            numerator: 22,
            denominator: 7,
        });
        expect(toFraction({ value: 0.4, maximumDenominator: 1 })).toEqual({
            numerator: 0,
            denominator: 1,
        });
    });

    it("has no answer for bad input", () => {
        expect(toFraction(Number.NaN)).toBeUndefined();
        expect(toFraction(1e300)).toBeUndefined();
        expect(toFraction({ value: 1, maximumDenominator: 0 })).toBeUndefined();
    });
});
