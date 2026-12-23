import { describe, expect, it } from "vitest";
import { toNameKey } from "./name-key.util.js";

describe("toNameKey", () => {
    it("drops case, accents and punctuation", () => {
        expect(toNameKey("  CÔTE d’Ivoire ")).toBe("cote d ivoire");
        expect(toNameKey("St. Kitts & Nevis")).toBe("saint kitts and nevis");
        expect(toNameKey("The Gambia")).toBe("gambia");
        expect(toNameKey(" .-")).toBe("");
    });

    it("reads letters NFKD leaves whole as plain ones", () => {
        expect(toNameKey("Adıyaman Łódź Đồng Trøndelag")).toBe(
            "adiyaman lodz dong trondelag",
        );
        expect(toNameKey("Hawaiʻi Æ ð þ ħ œ ß")).toBe("hawaii ae d th h oe ss");
    });

    it("joins dotted initials", () => {
        expect(toNameKey("U.K.")).toBe("uk");
        expect(toNameKey("U.A.E")).toBe("uae");
        expect(toNameKey("Washington D.C.")).toBe("washington dc");
        expect(toNameKey("St.Lucia")).toBe("saint lucia");
    });
});
