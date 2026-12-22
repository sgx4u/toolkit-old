import { describe, expect, it } from "vitest";
import { damp } from "./damp.js";

const move = { current: 0, target: 10, smoothing: 100, deltaTime: 100 };

describe("damp", () => {
    it("covers about 63% in one smoothing time", () => {
        expect(damp(move)).toBeCloseTo(6.321, 3);
    });

    it("jumps or stays at the edges", () => {
        expect(damp({ ...move, smoothing: 0 })).toBe(10);
        expect(damp({ ...move, deltaTime: 0 })).toBe(0);
    });

    it("has no answer for bad numbers", () => {
        expect(damp({ ...move, smoothing: -1 })).toBeUndefined();
        expect(damp({ ...move, deltaTime: Number.NaN })).toBeUndefined();
        expect(damp({ ...move, current: Infinity })).toBeUndefined();
    });
});
