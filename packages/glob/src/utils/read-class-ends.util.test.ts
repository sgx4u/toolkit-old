import { describe, expect, it } from "vitest";
import { readClassEnds } from "./read-class-ends.util.js";

describe("readClassEnds", () => {
    it("gives the index after each closing bracket", () => {
        expect(readClassEnds("[a]")[0]).toBe(3);
        expect(readClassEnds("[]]")[0]).toBe(3);
        expect(readClassEnds("[[:digit:]]")[0]).toBe(11);
        expect(readClassEnds("[\\]]")[0]).toBe(4);
        expect(readClassEnds("[a")[0]).toBe(-1);
    });
});
