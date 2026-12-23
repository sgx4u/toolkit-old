import { describe, expect, it } from "vitest";
import { removeStopWords } from "./remove-stop-words.js";

describe("removeStopWords", () => {
    it("drops stop words of the chosen language", () => {
        expect(removeStopWords("the cat and the hat")).toBe("cat hat");
        expect(removeStopWords({ text: "le chat", locale: "fr" })).toBe("chat");
        expect(removeStopWords({ text: "the cat", locale: "xx" })).toBe(
            "the cat",
        );
        expect(removeStopWords("")).toBe("");
        expect(removeStopWords({ text: "der Hund", locale: "de" })).toBe(
            "Hund",
        );
        expect(
            removeStopWords({ text: "यह एक किताब है", locale: "hi" }),
        ).toContain("किताब");
    });

    it("drops the elided article and the French stop words", () => {
        expect(removeStopWords({ text: "l'eau et le feu", locale: "fr" })).toBe(
            "eau feu",
        );
    });

    it("keeps a contraction as one word", () => {
        expect(removeStopWords("I don't see the cat’s hat, it’s late")).toBe(
            "see cat’s hat late",
        );
    });

    it("drops a stop word before an apostrophe in French and Italian", () => {
        expect(
            removeStopWords({ text: "l'homme et l’eau", locale: "fr" }),
        ).toBe("homme eau");
        expect(
            removeStopWords({ text: "dell'arte è aujourd'hui", locale: "it" }),
        ).toBe("arte aujourd'hui");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "the cat" });
        expect(removeStopWords(input)).toBe("cat");
        expect(input).toEqual({ text: "the cat" });
    });

    it("finishes a long input quickly", () => {
        const started = Date.now();
        expect(removeStopWords(`${"the ".repeat(20_000)}cat`)).toBe("cat");
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("drops stop words typed with decomposed accents", () => {
        const text = "même le café était là".normalize("NFD");

        expect(removeStopWords({ text, locale: "fr" })).toBe(
            "café là".normalize("NFD"),
        );
        expect(
            removeStopWords({ text: "l’étais".normalize("NFD"), locale: "fr" }),
        ).toBe("");
    });
});
