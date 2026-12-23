import { describe, expect, it } from "vitest";
import { convertDistance } from "./convert-distance.js";

describe("convertDistance", () => {
    it.each([
        [1, "mile", "foot", 5280],
        [1, "yard", "foot", 3],
        [1, "nautical-mile", "meter", 1852],
        [2500, "meter", "kilometer", 2.5],
        [-1, "kilometer", "meter", -1000],
        [0, "foot", "mile", 0],
    ] as const)("turns %s %s into %s", (distance, from, to, result) => {
        expect(convertDistance({ distance, from, to })).toBeCloseTo(result, 9);
    });

    it.each([Number.NaN, Number.POSITIVE_INFINITY])("refuses %s", (value) => {
        expect(() =>
            convertDistance({ distance: value, from: "foot", to: "mile" }),
        ).toThrow("convertDistance: distance must be a finite number");
    });
});
