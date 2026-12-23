import { describe, expect, it } from "vitest";
import { findOccurrences } from "./find-occurrences.util.js";

describe("findOccurrences", () => {
    it("finds every place, overlapping ones too", () => {
        expect([...findOccurrences("aaaa", "aa")]).toEqual([0, 1, 2]);
        expect([...findOccurrences("abababca", "ababc")]).toEqual([2]);
        expect([...findOccurrences("abc", "abcd")]).toEqual([]);
    });
});
