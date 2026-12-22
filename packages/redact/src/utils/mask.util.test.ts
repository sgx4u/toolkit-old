import { describe, expect, it } from "vitest";
import { readMaskGrapheme, repeatMask } from "./mask.util.js";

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
