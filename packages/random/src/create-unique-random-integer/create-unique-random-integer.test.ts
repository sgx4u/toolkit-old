import { describe, expect, it } from "vitest";
import { createSeededRandom } from "../create-seeded-random/create-seeded-random.js";
import { createUniqueRandomInteger } from "./create-unique-random-integer.js";

describe("createUniqueRandomInteger", () => {
    it("draws every integer once in each round", () => {
        const next = createUniqueRandomInteger({
            lower: -2,
            upper: 7,
            random: createSeededRandom(3),
        })!;
        const all = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7];

        for (let round = 0; round < 3; round += 1) {
            const drawn = Array.from({ length: 10 }, next);

            expect(drawn.sort((a, b) => a - b)).toEqual(all);
        }
    });

    it("draws the last place too", () => {
        const next = createUniqueRandomInteger({
            lower: 1,
            upper: 3,
            random: () => 0.99,
        })!;

        expect([next(), next(), next()]).toEqual([3, 2, 1]);
    });

    it("takes a huge range at once", () => {
        const next = createUniqueRandomInteger({ lower: 0, upper: 1e15 })!;

        expect(next()).not.toBe(next());
    });

    it("has no function for bad bounds", () => {
        expect(
            createUniqueRandomInteger({ lower: 2, upper: 1 }),
        ).toBeUndefined();
        expect(
            createUniqueRandomInteger({ lower: 0.5, upper: 1 }),
        ).toBeUndefined();
    });
});
