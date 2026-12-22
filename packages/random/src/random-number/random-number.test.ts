import { describe, expect, it } from "vitest";
import { randomNumber } from "./random-number.js";

describe("randomNumber", () => {
    it("maps the sample into the range", () => {
        expect(randomNumber({ lower: 10, upper: 20, random: () => 0.25 })).toBe(
            12.5,
        );
        expect(randomNumber({ lower: 3, upper: 3 })).toBe(3);
    });

    it("stays in the range with Math.random", () => {
        const value = randomNumber({ lower: -1, upper: 1 });

        expect(value).toBeGreaterThanOrEqual(-1);
        expect(value).toBeLessThan(1);
    });

    it.each([
        [2, 1],
        [Number.NaN, 1],
        [0, Infinity],
        [-1e308, 1e308],
    ])("has no answer from %s to %s", (lower, upper) => {
        expect(randomNumber({ lower, upper })).toBeUndefined();
    });
});
