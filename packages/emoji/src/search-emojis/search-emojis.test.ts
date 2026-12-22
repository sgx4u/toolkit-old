import { describe, expect, it } from "vitest";
import { searchEmojis } from "./search-emojis.js";

/** The emoji of the matches of `query`. */
function find(query: string, limit?: number): string[] {
    const options = limit === undefined ? { query } : { query, limit };

    return searchEmojis(options).map((match) => match.emoji);
}

describe("searchEmojis", () => {
    it("puts the exact shortcode first and ignores colons", () => {
        expect(find("smile", 1)).toEqual(["😄"]);
        expect(find(":smile:", 1)).toEqual(["😄"]);
        expect(find(":+1", 1)).toEqual(["👍"]);
        expect(find("-1", 1)).toEqual(["👎"]);
        expect(find(":smi")).toContain("😄");
    });

    it("finds by name, keyword and words in any order", () => {
        expect(find("grinning face", 1)).toEqual(["😀"]);
        expect(find("lol")).toContain("😂");
        expect(find("heart red")).toContain("❤️");
        expect(find("Red_Heart", 1)).toEqual(["❤️"]);
        expect(find("pinata", 1)).toEqual(["🪅"]);
        expect(find("india")).toContain("🇮🇳");
    });

    it("returns the name and the shortcodes", () => {
        expect(searchEmojis({ query: "thumbsup" })[0]).toEqual({
            emoji: "👍",
            name: "thumbs up",
            shortcodes: ["+1", "thumbsup"],
        });
    });

    it("leaves skin tones out", () => {
        expect(find("waving hand")).toEqual(["👋"]);
    });

    it("returns nothing for an empty or unmatched query", () => {
        for (const query of [
            "",
            "  ",
            ":",
            "::",
            "qqqqzz",
            "(",
            "a".repeat(201),
        ]) {
            expect(find(query)).toEqual([]);
        }
    });

    it("limits the matches", () => {
        expect(find("face", 3)).toHaveLength(3);
        expect(find("face", 0)).toEqual([]);
        expect(find("face", -1)).toEqual([]);
        expect(find("face", Number.NaN)).toEqual([]);
        expect(find("face").length).toBeGreaterThan(50);
    });
});
