import { describe, expect, it } from "vitest";
import { fromMeters, toMeters } from "./unit.util.js";

describe("toMeters and fromMeters", () => {
    it.each([
        ["meters", 1],
        ["kilometers", 1000],
        ["miles", 1609.344],
        ["nauticalMiles", 1852],
        ["feet", 0.3048],
        ["yards", 0.9144],
    ] as const)("knows the length of one of %s", (unit, meters) => {
        expect(toMeters(1, unit)).toBe(meters);
        expect(fromMeters(meters, unit)).toBe(1);
    });
});
