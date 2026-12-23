import { describe, expect, it } from "vitest";
import { extractKeywords } from "./extract-keywords.js";

describe("extractKeywords", () => {
    it("ranks by count, then first appearance", () => {
        expect(extractKeywords("cat hat cat")).toEqual([
            { keyword: "cat", count: 2 },
            { keyword: "hat", count: 1 },
        ]);
        expect(extractKeywords("the cat and the hat")).toEqual([
            { keyword: "cat", count: 1 },
            { keyword: "hat", count: 1 },
        ]);
        expect(extractKeywords({ text: "cat hat cat", limit: 1 })).toEqual([
            { keyword: "cat", count: 2 },
        ]);
        expect(extractKeywords("")).toEqual([]);
        expect(extractKeywords({ text: "cat", limit: 0 })).toEqual([]);
    });

    it("counts a word in any case and keeps its first form", () => {
        expect(extractKeywords("Cat's Cat cat, don't CAT")).toEqual([
            { keyword: "Cat", count: 3 },
            { keyword: "Cat's", count: 1 },
        ]);
    });

    it("finishes a long input quickly", () => {
        const started = Date.now();
        expect(extractKeywords("cat ".repeat(20_000))[0]).toEqual({
            keyword: "cat",
            count: 20_000,
        });
        expect(Date.now() - started).toBeLessThan(3000);
    });

    it("counts both accent forms and both apostrophes as one", () => {
        const accented = `café ${"café".normalize("NFD")}`;

        expect(extractKeywords(accented)).toEqual([
            { keyword: "café", count: 2 },
        ]);
        expect(extractKeywords("banana’s banana's")).toEqual([
            { keyword: "banana’s", count: 2 },
        ]);
    });
});
