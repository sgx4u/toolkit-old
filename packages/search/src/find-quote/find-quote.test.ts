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
        expect(found("example", "an ex\u00ADam\u2060ple")).toBe(
            "ex\u00ADam\u2060ple",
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

    it("matches whole words at both ends", () => {
        expect(found("we can", "We cannot refund this.")).toBeUndefined();
        expect(found("the price is 1", "The price is 100.")).toBeUndefined();
        expect(found("he is able", "she is able")).toBeUndefined();
        expect(found("legal", "The sale was illegal.")).toBeUndefined();
        expect(found("we can", "We can\u2019t.")).toBeUndefined();
        expect(found("t stop", "don't stop")).toBeUndefined();
        expect(found("costs 1", "It costs 1.5 or 1,000")).toBeUndefined();
        expect(found("5 or", "1.5 or 2")).toBeUndefined();
        expect(found("\u0915", "\u0915\u0940")).toBeUndefined();
        expect(found("legal", "illegal, but legal.")).toBe("legal");
        expect(findQuote({ quote: "legal", text: "illegal legal" })).toEqual({
            start: 8,
            end: 13,
        });
        expect(found("price is 1", "The price is 1.")).toBe("price is 1");
        expect(found("(a)", "x(a)y")).toBe("(a)");
        expect(found("legal", "'legal'")).toBe("legal");
    });

    it("needs no word break in a script without spaces", () => {
        expect(found("京都", "東京都庁")).toBe("京都");
        expect(found("iPhone", "新しいiPhoneを")).toBe("iPhone");
        expect(found("コー", "コーヒー")).toBe("コー");
        expect(found("価格は1", "価格は100円")).toBeUndefined();
    });

    it("compares Korean syllables with their parts", () => {
        const composed = "한글 문서";
        const parts = composed.normalize("NFD");
        expect(found(composed, `x ${parts} y`)).toBe(parts);
        expect(found(parts, `x ${composed} y`)).toBe(composed);
    });

    it("passes many partial places in time", () => {
        const text = "a".repeat(100_000);
        const started = performance.now();
        expect(found("a".repeat(50_000), text)).toBeUndefined();
        expect(performance.now() - started).toBeLessThan(2000);
    });

    it("reads the modifier apostrophe as an apostrophe", () => {
        expect(findQuote({ quote: "пам", text: "памʼять" })).toBeUndefined();
        expect(findQuote({ quote: "can", text: "canʼt" })).toBeUndefined();
        expect(findQuote({ quote: "it's", text: "itʼs" })).toEqual({
            start: 0,
            end: 4,
        });
    });

    it("reads full-width letters and digits as ordinary ones", () => {
        expect(
            findQuote({ quote: "abc 12", text: "型番ＡＢＣ　１２" }),
        ).toEqual({
            start: 2,
            end: 8,
        });
    });
});

describe("findQuote guillemets", () => {
    it.each(["‹oui›", "›oui‹", "«oui»"])("reads %s as quotes", (quote) => {
        expect(findQuote({ quote, text: 'il dit "oui"' })).toEqual({
            start: 7,
            end: 12,
        });
    });
});
