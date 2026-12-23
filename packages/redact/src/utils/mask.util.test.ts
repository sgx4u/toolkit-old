import { describe, expect, it } from "vitest";
import { maskDigits, readMaskGrapheme, repeatMask } from "./mask.util.js";

describe("mask", () => {
    it("reads the first grapheme and repeats it", () => {
        expect(readMaskGrapheme(undefined)).toBe("*");
        expect(readMaskGrapheme("")).toBe("*");
        expect(readMaskGrapheme("#x")).toBe("#");
        expect(readMaskGrapheme("e\u0301x")).toBe("e\u0301");
        expect(repeatMask("*", 3)).toBe("***");
        expect(repeatMask("*", 0)).toBe("");
    });
});

describe("maskDigits", () => {
    it("masks all but the last digits and keeps the rest", () => {
        expect(maskDigits("55-0147", "*", 2)).toBe("**-**47");
        expect(maskDigits("0147", "#", 4)).toBe("####");
        expect(maskDigits("none", "*", 4)).toBeUndefined();
    });
});
