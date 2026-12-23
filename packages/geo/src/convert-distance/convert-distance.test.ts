import { describe, expect, it } from "vitest";
import { convertDistance } from "./convert-distance.js";

describe("convertDistance", () => {
    it.each([
        [1, "miles", "feet", 5280],
        [1, "yards", "feet", 3],
        [1, "nauticalMiles", "meters", 1852],
        [2500, "meters", "kilometers", 2.5],
        [-1, "kilometers", "meters", -1000],
        [0, "feet", "miles", 0],
    ] as const)("turns %s %s into %s", (distance, from, to, result) => {
        expect(convertDistance({ distance, from, to })).toBeCloseTo(result, 9);
    });

    it.each([Number.NaN, Number.POSITIVE_INFINITY])("refuses %s", (value) => {
        expect(() =>
            convertDistance({ distance: value, from: "feet", to: "miles" }),
        ).toThrow("convertDistance: distance must be a finite number");
    });
});
