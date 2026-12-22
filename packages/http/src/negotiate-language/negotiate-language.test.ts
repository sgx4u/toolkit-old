import { describe, expect, it } from "vitest";
import { negotiateLanguage } from "./negotiate-language.js";

describe("negotiateLanguage", () => {
    it("reads q with spaces around =", () => {
        expect(
            negotiateLanguage({
                header: "fr; q = 1, en;q=0.5",
                supported: ["en", "fr"],
            }),
        ).toBe("fr");
    });

    it("does not cut a q=0 range back to a shorter tag", () => {
        expect(
            negotiateLanguage({ header: "en-US;q=0, en", supported: ["en"] }),
        ).toBe("en");
        expect(
            negotiateLanguage({
                header: "en;q=0, *",
                supported: ["en-US", "fr"],
            }),
        ).toBe("fr");
    });

    it("reads the qualities 0. and 1.", () => {
        expect(
            negotiateLanguage({
                header: "fr;q=1., en;q=0.5",
                supported: ["en", "fr"],
            }),
        ).toBe("fr");
        expect(
            negotiateLanguage({
                header: "en;q=0., *",
                supported: ["en", "fr"],
            }),
        ).toBe("fr");
    });

    it("never falls back to a sibling tag when cutting the range", () => {
        expect(
            negotiateLanguage({ header: "zh-Hant", supported: ["zh-Hans"] }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({ header: "en-GB", supported: ["en-US"] }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({ header: "pt-BR", supported: ["pt-PT"] }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({ header: "en-GB", supported: ["en-US", "en"] }),
        ).toBe("en");
    });

    it("matches exactly, then by prefix, then by cutting the range", () => {
        expect(
            negotiateLanguage({
                header: "en-US",
                supported: ["en-US", "en"],
            }),
        ).toBe("en-US");
        expect(
            negotiateLanguage({ header: "en", supported: ["en-US", "fr"] }),
        ).toBe("en-US");
        expect(
            negotiateLanguage({ header: "en-GB", supported: ["en", "en-US"] }),
        ).toBe("en");
        expect(negotiateLanguage({ header: "en", supported: ["EN-US"] })).toBe(
            "EN-US",
        );
    });

    it("uses quality, * and q=0 exclusions", () => {
        expect(
            negotiateLanguage({
                header: "fr, en;q=0.8",
                supported: ["en", "de"],
            }),
        ).toBe("en");
        expect(
            negotiateLanguage({ header: "*", supported: ["en", "fr"] }),
        ).toBe("en");
        expect(
            negotiateLanguage({
                header: "de;q=0, *",
                supported: ["de", "en"],
            }),
        ).toBe("en");
        expect(
            negotiateLanguage({ header: "de", supported: ["en"] }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({ header: "en", supported: [] }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({
                header: "zh-Hans-CN",
                supported: ["zh-Hans", "en"],
            }),
        ).toBe("zh-Hans");
        expect(
            negotiateLanguage({
                header: "*;q=0",
                supported: ["en"],
            }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({
                header: "en-US,en;q=0",
                supported: ["en"],
            }),
        ).toBeUndefined();
        expect(
            negotiateLanguage({
                header: "en, en-US;q=0",
                supported: ["en-US"],
            }),
        ).toBeUndefined();
    });
});
