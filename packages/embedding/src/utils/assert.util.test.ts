import { describe, expect, it } from "vitest";
import { assertCount, assertWeights } from "./assert.util.js";

describe("assert util", () => {
    it("takes counts of at least 1 and Infinity", () => {
        for (const value of [1, 7, Number.POSITIVE_INFINITY]) {
            expect(() =>
                assertCount({ functionName: "f", name: "n", value }),
            ).not.toThrow();
        }
        for (const value of [0, -1, 1.5, Number.NaN]) {
            expect(() =>
                assertCount({ functionName: "f", name: "n", value }),
            ).toThrow(RangeError);
        }
    });

    it("sums usable weights and refuses the rest", () => {
        expect(
            assertWeights({ functionName: "f", weights: [1, 2], length: 2 }),
        ).toBe(3);
        for (const weights of [[1], [1, -1], [0, 0], [1, Number.NaN]]) {
            expect(() =>
                assertWeights({ functionName: "f", weights, length: 2 }),
            ).toThrow(RangeError);
        }
    });
});
