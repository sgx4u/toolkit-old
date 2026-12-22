import { describe, expect, it } from "vitest";
import { findQuote } from "./find-quote.js";

const found = (quote: string, text: string): string | undefined => {
    const range = findQuote({ quote, text });

    return range && text.slice(range.start, range.end);
};

describe("findQuote", () => {
    it("ignores case, white space and the form of quotes", () => {
        const text = "He said:\n“We ship  on\r\n\tFriday.”";
        expect(found('"we ship on friday."', text)).toBe(
            "“We ship  on\r\n\tFriday.”",
        );
        expect(findQuote({ quote: "we ship on Monday", text })).toBeUndefined();
    });

    it("reads dashes, ellipses, guillemets and invisible characters", () => {
        expect(found("a - b... 'c'", "x A — b… ‘C’ y")).toBe("A — b… ‘C’");
        expect(found('"oui"', "«oui»")).toBe("«oui»");
        expect(found("example", "an ex\u00ADam\u200Bple")).toBe(
            "ex\u00ADam\u200Bple",
        );
    });

    it("drops quote marks and space around the quote", () => {
        expect(found('  "ship it"  ', "Please ship it now")).toBe("ship it");
        expect(found("'ship it'", "Please ship it now")).toBe("ship it");
        expect(found('""', "a")).toBeUndefined();
    });

    it("gives the first place and compares composed and decomposed text", () => {
        expect(findQuote({ quote: "ab", text: "ab ab" })).toEqual({
            start: 0,
            end: 2,
        });
        expect(found("caf\u00E9 au", "Un cafe\u0301 au lait")).toBe(
            "cafe\u0301 au",
        );
        expect(found("ΟΔΟΣ", "η οδος")).toBe("οδος");
    });

    it("keeps accents and punctuation", () => {
        expect(found("cafe", "café")).toBeUndefined();
        expect(found("yes, no", "yes no")).toBeUndefined();
    });

    it("gives undefined for an empty quote or text", () => {
        expect(found("", "a")).toBeUndefined();
        expect(found("  \n", "a b")).toBeUndefined();
        expect(found("a", "")).toBeUndefined();
    });
});
