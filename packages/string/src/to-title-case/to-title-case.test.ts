import { describe, expect, it } from "vitest";
import { toTitleCase } from "./to-title-case.js";

describe("toTitleCase", () => {
    it("matches every example", () => {
        expect(toTitleCase("the lord of the rings")).toBe(
            "The Lord Of The Rings",
        );
        expect(
            toTitleCase({ text: "the lord of the rings", style: "apa" }),
        ).toBe("The Lord of the Rings");
        expect(toTitleCase("don't stop")).toBe("Don't Stop");
    });

    it("keeps APA and Chicago small words down and accepts a custom list", () => {
        expect(
            toTitleCase({ text: "a tale of two cities", style: "apa" }),
        ).toBe("A Tale of Two Cities");
        expect(
            toTitleCase({ text: "the lord of the rings", style: "chicago" }),
        ).toBe("The Lord of the Rings");
        expect(
            toTitleCase({
                text: "war of peace",
                style: "apa",
                smallWords: ["of"],
            }),
        ).toBe("War of Peace");
        expect(toTitleCase("rock’n’roll")).toBe("Rock’n’roll");
        expect(toTitleCase("a+b")).toBe("A B");
        expect(toTitleCase("")).toBe("");
        expect(toTitleCase({ text: "istanbul", locale: "tr" })).toBe(
            "İstanbul",
        );
    });

    it("keeps emoji, combining marks, \\r\\n and lone surrogates", () => {
        expect(toTitleCase("👨‍👩‍👧")).toBe("👨‍👩‍👧");
        expect(toTitleCase("e\u0301")).toBe("E\u0301");
        expect(toTitleCase("foo\r\nbar")).toBe("Foo Bar");
        expect(toTitleCase("\uD800a")).toBe("\uD800 A");
        expect(toTitleCase("مرحبا")).toBe("مرحبا");
        expect(toTitleCase("你好")).toBe("你好");
    });

    it("ignores a malformed locale", () => {
        expect(toTitleCase({ text: "istanbul", locale: "en_US" })).toBe(
            "Istanbul",
        );
    });

    it("does not change a frozen arguments object or small-word list", () => {
        const smallWords = Object.freeze(["of"]);
        const input = Object.freeze({
            text: "war of peace",
            style: "apa" as const,
            smallWords,
        });

        expect(toTitleCase(input)).toBe("War of Peace");
        expect(smallWords).toEqual(["of"]);
        expect(input.text).toBe("war of peace");
    });

    it("finishes a long hostile input quickly", () => {
        const hostile = "a-".repeat(50_000);
        const started = Date.now();
        expect(toTitleCase(hostile).startsWith("A A")).toBe(true);
        expect(Date.now() - started).toBeLessThan(3000);
    });
});

describe("toTitleCase with keepCapitals", () => {
    it("keeps words that have inner capitals", () => {
        const text = "the iPhone or MP3 of NASA and mcDonald's";

        expect(toTitleCase({ text, style: "apa", keepCapitals: true })).toBe(
            "The iPhone or MP3 of NASA and mcDonald's",
        );
        expect(toTitleCase("NASA launch")).toBe("Nasa Launch");
    });
});
