import { describe, expect, it } from "vitest";
import { formatCount } from "./format-count.js";

describe("formatCount", () => {
    it("formats the number and the English noun", () => {
        expect(formatCount({ text: "apple", count: 1 })).toBe("1 apple");
        expect(formatCount({ text: "apple", count: 2 })).toBe("2 apples");
        expect(formatCount({ text: "cat", count: 2 })).toBe("2 cats");
        expect(formatCount({ text: "", count: 2 })).toBe("2");
        expect(formatCount({ text: "mouse", count: 2 })).toBe("2 mice");
        expect(formatCount({ text: "cats", count: 1 })).toBe("1 cat");
        expect(formatCount({ text: "boxes", count: 1 })).toBe("1 box");
        expect(formatCount({ text: "cat", count: -0 })).toBe("0 cats");
    });

    it("uses a valid locale for the number and ignores a malformed one", () => {
        expect(formatCount({ text: "cat", count: 1000, locale: "en" })).toBe(
            "1,000 cats",
        );
        expect(formatCount({ text: "cat", count: 1000, locale: "en_US" })).toBe(
            "1,000 cats",
        );
        expect(formatCount({ text: "cat", count: 1000, locale: "de" })).toBe(
            "1.000 cats",
        );
    });

    it("returns undefined for a non-finite count and copies unicode nouns", () => {
        expect(
            formatCount({ text: "cat", count: Number.POSITIVE_INFINITY }),
        ).toBeUndefined();
        expect(formatCount({ text: "cat", count: Number.NaN })).toBeUndefined();
        expect(formatCount({ text: "👨‍👩‍👧", count: 2 })).toBe("2 👨‍👩‍👧s");
        expect(formatCount({ text: "e\u0301", count: 2 })).toBe("2 e\u0301s");
        expect(formatCount({ text: "\uD800", count: 2 })).toBe("2 \uD800s");
    });

    it("inflects the noun before of and reads a word ending in -is", () => {
        expect(formatCount({ text: "cup of coffee", count: 2 })).toBe(
            "2 cups of coffee",
        );
        expect(formatCount({ text: "mantis", count: 1 })).toBe("1 mantis");
    });

    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({ text: "apple", count: 2, locale: "en" });
        expect(formatCount(input)).toBe("2 apples");
        expect(input).toEqual({ text: "apple", count: 2, locale: "en" });
    });

    it("keeps a possessive whole", () => {
        expect(formatCount({ text: "McDonald's", count: 1 })).toBe(
            "1 McDonald's",
        );
    });
});
