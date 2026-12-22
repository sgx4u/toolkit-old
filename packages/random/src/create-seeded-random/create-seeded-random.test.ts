import { describe, expect, it } from "vitest";
import { createSeededRandom } from "./create-seeded-random.js";

/** The first values of a seed. */
function draw(seed: number | string): number[] {
    const random = createSeededRandom(seed);

    return Array.from({ length: 5 }, random);
}

describe("createSeededRandom", () => {
    it("repeats a sequence for the same seed", () => {
        expect(draw("level-1")).toEqual(draw("level-1"));
        expect(draw(42)).toEqual(draw("42"));
    });

    it("differs between seeds", () => {
        expect(draw(1)).not.toEqual(draw(2));
        expect(draw("")).not.toEqual(draw("a"));
    });

    it("stays from 0 up to 1", () => {
        const random = createSeededRandom(7);
        const values = Array.from({ length: 10_000 }, random);

        expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
        expect(Math.max(...values)).toBeLessThan(1);
    });
});
