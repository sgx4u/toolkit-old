import { describe, expect, it } from "vitest";
import { toNameKey } from "./name-key.util.js";

describe("toNameKey", () => {
    it("drops case, accents and punctuation", () => {
        expect(toNameKey("  CÔTE d’Ivoire ")).toBe("cote d ivoire");
        expect(toNameKey("St. Kitts & Nevis")).toBe("saint kitts and nevis");
        expect(toNameKey("The Gambia")).toBe("gambia");
        expect(toNameKey(" .-")).toBe("");
    });
});
