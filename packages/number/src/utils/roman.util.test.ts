import { describe, expect, it } from "vitest";
import { readRomanNumeral, writeRomanNumeral } from "./roman.util.js";

describe("roman", () => {
    it("round-trips the whole standard range", () => {
        for (let value = 1; value <= 3999; value += 1) {
            const written = writeRomanNumeral(value);
            expect(readRomanNumeral(written)).toBe(value);
            expect(readRomanNumeral(written.toLowerCase())).toBe(value);
        }
    });

    it("rejects a non-standard form", () => {
        expect(readRomanNumeral("IIII")).toBeUndefined();
        expect(readRomanNumeral("IC")).toBeUndefined();
        expect(readRomanNumeral("")).toBeUndefined();
        expect(readRomanNumeral("ABC")).toBeUndefined();
    });
});
