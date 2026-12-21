import { describe, expect, it } from "vitest";
import { weightedSum } from "./weighted-sum.util.js";

describe("weightedSum", () => {
    it("reduces a cyclic weighted sum", () => {
        expect(
            weightedSum("123456782", {
                weights: [1, 4, 3, 7, 5, 8, 6, 9, 10],
                modulus: 11,
            }),
        ).toBe(0);
        expect(
            weightedSum("12345678", {
                weights: [2, 10, 5, 3, 3, 4, 9],
                modulus: 11,
            }),
        ).toBeGreaterThanOrEqual(0);
        expect(
            weightedSum("BA", {
                weights: [-1, 2],
                modulus: 11,
                reverse: true,
                alphabet: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ",
                sumByDigit: true,
            }),
        ).toBeGreaterThanOrEqual(0);
    });
});
