import { describe, expect, it } from "vitest";
import { transliterateText } from "./transliteration.util.js";

describe("transliterateText", () => {
    it("maps letters and applies German spelling", () => {
        expect(transliterateText("Äpfel", undefined)).toBe("Apfel");
        expect(transliterateText("Äpfel", ["de"])).toBe("Aepfel");
        expect(transliterateText("Привет", undefined)).toBe("Privet");
        expect(transliterateText("", undefined)).toBe("");
    });

    it("ignores a locale Intl cannot read", () => {
        const Original = Intl.Locale;
        Object.defineProperty(Intl, "Locale", {
            configurable: true,
            writable: true,
            value: class {
                constructor() {
                    throw new Error("refused");
                }
            },
        });
        try {
            expect(transliterateText("Äpfel", ["de"])).toBe("Apfel");
        } finally {
            Object.defineProperty(Intl, "Locale", {
                configurable: true,
                writable: true,
                value: Original,
            });
        }
    });
});
