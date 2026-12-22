import { describe, expect, it } from "vitest";
import { fromRomanNumeral } from "./from-roman-numeral.js";

describe("fromRomanNumeral", () => {
    it("reads standard form in any letter case", () => {
        expect(fromRomanNumeral("IV")).toBe(4);
        expect(fromRomanNumeral("mcmxciv")).toBe(1994);
        expect(fromRomanNumeral("IIII")).toBeUndefined();
        expect(fromRomanNumeral("IC")).toBeUndefined();
        expect(fromRomanNumeral("")).toBeUndefined();
        expect(fromRomanNumeral("MMMM")).toBeUndefined();
    });
});
