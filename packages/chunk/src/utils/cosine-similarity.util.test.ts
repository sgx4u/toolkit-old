import { describe, expect, it } from "vitest";

import { cosineSimilarity } from "./cosine-similarity.util.js";

describe("cosineSimilarity", () => {
    it("returns 1 for the same direction and 0 for orthogonal vectors", () => {
        expect(cosineSimilarity("probe", [1, 0], [2, 0])).toBe(1);
        expect(cosineSimilarity("probe", [1, 0], [0, 1])).toBe(0);
        expect(cosineSimilarity("probe", [1, 0], [-1, 0])).toBe(-1);
    });

    it("returns 0 when either vector is zero", () => {
        expect(cosineSimilarity("probe", [0, 0], [1, 0])).toBe(0);
        expect(cosineSimilarity("probe", [1, 0], [0, 0])).toBe(0);
    });

    it("reads a typed array", () => {
        expect(
            cosineSimilarity(
                "probe",
                new Float32Array([1, 0]),
                new Float32Array([1, 0]),
            ),
        ).toBe(1);
    });

    it("throws a RangeError when the lengths differ", () => {
        expect(() =>
            cosineSimilarity("chunkBySimilarity", [1, 0], [1]),
        ).toThrow(
            new RangeError(
                "chunkBySimilarity: vectors must have the same length, received 2 and 1",
            ),
        );
    });

    it("returns 0 when it cannot be worked out", () => {
        expect(cosineSimilarity("probe", [Number.NaN], [1])).toBe(0);
        expect(cosineSimilarity("probe", [1e200], [1e200])).toBe(0);
    });
});
