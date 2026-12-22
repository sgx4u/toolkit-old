import { describe, expect, it } from "vitest";
import {
    digitsIgnoringSpaceAndHyphen,
    isAsciiDigits,
    mod97,
    passesGtin,
    passesLuhn,
} from "./checksum.util.js";

describe("checksum helpers", () => {
    it("runs Luhn, GTIN and mod-97", () => {
        expect(passesLuhn("79927398713")).toBe(true);
        expect(passesLuhn("79927398710")).toBe(false);
        expect(passesGtin("4006381333931")).toBe(true);
        expect(passesGtin("96385074")).toBe(true);
        expect(mod97("WEST12345698765432GB82")).toBe(1);
    });

    it("strips spaces and hyphens from digit text", () => {
        expect(digitsIgnoringSpaceAndHyphen("4242-4242")).toBe("42424242");
        expect(digitsIgnoringSpaceAndHyphen("12 34")).toBe("1234");
        expect(digitsIgnoringSpaceAndHyphen("")).toBeUndefined();
        expect(digitsIgnoringSpaceAndHyphen(" - ")).toBeUndefined();
        expect(digitsIgnoringSpaceAndHyphen("12a")).toBeUndefined();
        expect(isAsciiDigits("012")).toBe(true);
        expect(isAsciiDigits("")).toBe(false);
        expect(isAsciiDigits("12a")).toBe(false);
    });
});
