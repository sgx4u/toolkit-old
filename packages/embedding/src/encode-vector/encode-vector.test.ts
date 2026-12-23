import { describe, expect, it } from "vitest";
import { decodeVector } from "../decode-vector/decode-vector.js";
import { randomVectors } from "../utils/random-vectors.util.js";
import { encodeVector } from "./encode-vector.js";

describe("encodeVector", () => {
    it("writes little-endian 32-bit floats", () => {
        expect(encodeVector([1, -2])).toBe("AACAPwAAAMA=");
        expect(encodeVector([])).toBe("");
    });

    it("reads back as the nearest floats", () => {
        const [vector] = randomVectors(13, 1, 1536) as [number[]];
        expect(decodeVector(encodeVector(vector))).toEqual(
            Float32Array.from(vector),
        );
    });
});
