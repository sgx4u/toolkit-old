import { describe, expect, it } from "vitest";
import { normalizePunctuation } from "../normalize-punctuation/normalize-punctuation.js";
import { applySmartQuotes } from "./apply-smart-quotes.js";

describe("applySmartQuotes", () => {
    it("curls quotes, apostrophes, dashes and ellipses", () => {
        expect(applySmartQuotes('"x"')).toBe("“x”");
        expect(applySmartQuotes("'x'")).toBe("‘x’");
        expect(applySmartQuotes("don't")).toBe("don’t");
        expect(applySmartQuotes("the 90's")).toBe("the 90’s");
        expect(applySmartQuotes("'90s")).toBe("’90s");
        expect(applySmartQuotes("---")).toBe("—");
        expect(applySmartQuotes("--")).toBe("–");
        expect(applySmartQuotes("...")).toBe("…");
        expect(applySmartQuotes('She said, "It\'s fine."')).toBe(
            "She said, “It’s fine.”",
        );
        expect(applySmartQuotes('""')).toBe("””");
        expect(applySmartQuotes('"-"')).toBe("”-“");
        expect(applySmartQuotes("Wait...'tis the season")).toBe(
            "Wait…’tis the season",
        );
        expect(applySmartQuotes("Wait…'tis the season")).toBe(
            "Wait…’tis the season",
        );
        expect(applySmartQuotes('Wait..."tis')).toBe("Wait…”tis");
    });

    it("curls every decade apostrophe and nested quote in a string", () => {
        expect(applySmartQuotes("the '90s and '80s")).toBe("the ’90s and ’80s");
        expect(applySmartQuotes("'90s and '80s")).toBe("’90s and ’80s");
        expect(applySmartQuotes("the '90's and '80's")).toBe(
            "the ’90’s and ’80’s",
        );
        expect(applySmartQuotes(`say "'hello'" and "'goodbye'"`)).toBe(
            "say “‘hello’” and “‘goodbye’”",
        );
        expect(applySmartQuotes(`"'Tis" and "'Twas"`)).toBe(
            "“‘Tis” and “‘Twas”",
        );
    });

    it("opens a leading quote before punctuation that a word follows", () => {
        expect(applySmartQuotes('"-foo"')).toBe("“-foo”");
        expect(applySmartQuotes("'-foo")).toBe("‘-foo");
        expect(applySmartQuotes('"')).toBe("“");
    });

    it("leaves typographic text unchanged", () => {
        expect(applySmartQuotes("“already”")).toBe("“already”");
        expect(applySmartQuotes(applySmartQuotes('"x" -- y...'))).toBe(
            applySmartQuotes('"x" -- y...'),
        );
    });

    it("does not restore dashes through normalizePunctuation", () => {
        expect(normalizePunctuation(applySmartQuotes('"x"'))).toBe('"x"');
        expect(normalizePunctuation(applySmartQuotes("..."))).toBe("...");
        expect(normalizePunctuation(applySmartQuotes("---"))).toBe("-");
        expect(normalizePunctuation(applySmartQuotes("--"))).toBe("-");
    });
});
