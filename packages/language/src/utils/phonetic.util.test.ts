import { describe, expect, it } from "vitest";
import { readPhoneticLetters } from "./phonetic.util.js";

describe("readPhoneticLetters", () => {
    it("keeps ASCII letters after stripping accents", () => {
        expect(readPhoneticLetters("Éric")).toEqual(["E", "R", "I", "C"]);
        expect(readPhoneticLetters("123")).toEqual([]);
        expect(readPhoneticLetters("")).toEqual([]);
        expect(readPhoneticLetters("e\u0301")).toEqual(["E"]);
    });
});
