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

    it("ranks the kinds of match, then keeps the order of Unicode", () => {
        // exact shortcode, then exact name
        expect(find("camel")).toEqual(["🐫", "🐪"]);
        // exact name, then exact keyword
        expect(find("scorpio")).toEqual(["♏", "🦂"]);
        // shortcode, exact keywords, shortcode starts, name, keyword
        expect(find("sweat")).toEqual([
            "😓",
            "😥",
            "💧",
            "😅",
            "💦",
            "😰",
            "🥵",
        ]);
        // shortcode starts before words of the name
        expect(find("crying").slice(4)).toEqual(["😿", "😢", "😭"]);
        // words of the name before words of a keyword
        expect(find("chin").slice(1, 6)).toEqual([
            "🇨🇳",
            "🇭🇰",
            "🇲🇴",
            "👲",
            "🤏",
        ]);
        // words of a keyword before a shortcode that contains the query
        expect(find("poo").slice(3)).toEqual(["👙", "🪠", "🥣", "🥄"]);
    });

    it("reads a query of 200 characters but no longer one", () => {
        expect("smile ".repeat(33)).toHaveLength(198);
        expect(find("smile ".repeat(33))).toContain("😄");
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
            "smile ".repeat(34),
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
