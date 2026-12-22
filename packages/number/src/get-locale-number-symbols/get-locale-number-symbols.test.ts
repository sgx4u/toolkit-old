import { describe, expect, it } from "vitest";
import { getLocaleNumberSymbols } from "./get-locale-number-symbols.js";

describe("getLocaleNumberSymbols", () => {
    it("reads the signs of a locale", () => {
        expect(getLocaleNumberSymbols("de")).toEqual({
            digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
            group: ".",
            decimal: ",",
            minus: "-",
            percent: "%",
        });
        expect(getLocaleNumberSymbols("ar-EG")?.digits[5]).toBe("٥");
    });

    it("has no answer for a malformed tag", () => {
        expect(getLocaleNumberSymbols("en_US")).toBeUndefined();
        expect(getLocaleNumberSymbols("")).toBeUndefined();
    });
});
