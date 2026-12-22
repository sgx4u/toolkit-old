import { describe, expect, it } from "vitest";
import { randomInteger } from "../random-integer/random-integer.js";
import { getSecureRandom } from "./get-secure-random.js";

describe("getSecureRandom", () => {
    it("stays from 0 up to 1 and varies", () => {
        const values = Array.from({ length: 100 }, getSecureRandom);

        expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
        expect(new Set(values).size).toBe(100);
    });

    it("works as a random option", () => {
        const value = randomInteger({
            lower: 1,
            upper: 6,
            random: getSecureRandom,
        });

        expect([1, 2, 3, 4, 5, 6]).toContain(value);
    });
});
