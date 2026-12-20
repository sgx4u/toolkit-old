import { describe, expect, it } from "vitest";
import { transliterate } from "./transliterate.js";

describe("transliterate", () => {
    it("maps Latin, Greek, Cyrillic, Arabic, Hebrew, and Devanagari", () => {
        expect(transliterate("Äpfel")).toBe("Apfel");
        expect(transliterate({ text: "Äpfel", locale: "de" })).toBe("Aepfel");
        expect(transliterate({ text: "Größe", locale: "de-DE" })).toBe(
            "Groesse",
        );
        expect(transliterate("β")).toBe("v");
        expect(transliterate("Привет")).toBe("Privet");
        expect(transliterate("ب")).toBe("b");
        expect(transliterate("ש")).toBe("sh");
        expect(transliterate("क")).toBe("k");
        expect(transliterate("")).toBe("");
        expect(transliterate({ text: "Äpfel", locale: "en_US" })).toBe("Apfel");
        expect(transliterate({ text: "a", locale: "" })).toBe("a");
    });

    it.each([
        { locale: ["en", "de"] as const, expected: "Aepfel" },
        { locale: "en", expected: "Apfel" },
    ])("maps with a locale", ({ locale, expected }) => {
        expect(transliterate({ text: "\u00c4pfel", locale })).toBe(expected);
    });

    it.each([
        { text: "\u1e69", expected: "s" },
        { text: "\u01ff", expected: "o" },
        { text: "e\u0301", expected: "e" },
        { text: "한국", expected: "한국" },
        { text: "👨‍👩‍👧", expected: "👨‍👩‍👧" },
        { text: "\uD800", expected: "\uD800" },
        { text: "مرحبا", expected: "mrhba" },
        { text: "你好", expected: "你好" },
    ])("maps $text", ({ text, expected }) => {
        expect(transliterate(text)).toBe(expected);
    });

    it("applies German spelling to a decomposed umlaut", () => {
        expect(transliterate({ text: "A\u0308pfel", locale: "de" })).toBe(
            "Aepfel",
        );
    });

    it("handles a German letter followed by a long run of marks", () => {
        expect(
            transliterate({
                text: "a\u0308" + "\u0301".repeat(40),
                locale: "de",
            }),
        ).toBe("ae");
    });

    it.each([
        ["Ђ", "Dj"],
        ["ђ", "dj"],
        ["Ј", "J"],
        ["ј", "j"],
        ["Љ", "Lj"],
        ["љ", "lj"],
        ["Њ", "Nj"],
        ["њ", "nj"],
        ["Ћ", "C"],
        ["ћ", "c"],
        ["Џ", "Dz"],
        ["џ", "dz"],
        ["Ѕ", "Dz"],
        ["ѕ", "dz"],
        ["Ѓ", "Gj"],
        ["ѓ", "gj"],
        ["Ќ", "Kj"],
        ["ќ", "kj"],
    ])("maps %s to %s", (letter, expected) => {
        expect(transliterate(letter)).toBe(expected);
    });

    it("maps whole words", () => {
        expect(transliterate("Ђорђе")).toBe("Djordje");
        expect(transliterate("Љубљана")).toBe("Ljubljana");
        expect(transliterate("Скопје")).toBe("Skopje");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "Äpfel", locale: "de" });
        expect(transliterate(input)).toBe("Aepfel");
        expect(input).toEqual({ text: "Äpfel", locale: "de" });
    });

    it("finishes a long run of marks in well under one second", () => {
        const start = performance.now();
        expect(transliterate("a" + "\u0301".repeat(100_000))).toBe("a");
        expect(performance.now() - start).toBeLessThan(1000);
    });
});
