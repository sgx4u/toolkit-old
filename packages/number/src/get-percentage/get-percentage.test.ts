import { describe, expect, it } from "vitest";
import { getPercentage } from "./get-percentage.js";

describe("getPercentage", () => {
    it.each([
        [30, 200, 15],
        [1, 8, 12.5],
        [3, 2, 150],
    ])("is %s of %s", (part, whole, percent) => {
        expect(getPercentage({ part, whole })).toBe(percent);
    });

    it("has no answer for a zero whole or a bad number", () => {
        expect(getPercentage({ part: 1, whole: 0 })).toBeUndefined();
        expect(getPercentage({ part: Number.NaN, whole: 1 })).toBeUndefined();
    });
});
