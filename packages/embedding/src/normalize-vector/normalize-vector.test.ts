import { describe, expect, it } from "vitest";
import { normalizeVector } from "./normalize-vector.js";

describe("normalizeVector", () => {
    it("scales to length 1", () => {
        expect(normalizeVector([3, 4])).toEqual([0.6, 0.8]);
        expect(normalizeVector(new Float32Array([0, -2]))).toEqual([0, -1]);
        expect(normalizeVector([1e200, 0])).toEqual([1, 0]);
    });

    it("keeps a zero vector as zeros and never gives NaN for it", () => {
        expect(normalizeVector([0, 0])).toEqual([0, 0]);
        expect(normalizeVector([])).toEqual([]);
    });

    it("does not change its argument", () => {
        const vector = Object.freeze([3, 4]);
        normalizeVector(vector);
        expect(vector).toEqual([3, 4]);
    });
});
