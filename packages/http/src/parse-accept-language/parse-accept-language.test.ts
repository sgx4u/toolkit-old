import { describe, expect, it } from "vitest";
import { parseAcceptLanguage } from "./parse-accept-language.js";

describe("parseAcceptLanguage", () => {
    it("allows spaces or tabs around = in q", () => {
        for (const header of ["en;q =0.9", "en;q = 0.9", "en;q\t=0.9"]) {
            expect(parseAcceptLanguage(header)).toEqual([
                { tag: "en", quality: 0.9 },
            ]);
        }
        expect(parseAcceptLanguage("en;qs=0.9")).toEqual([]);
    });

    it("reads the qualities 0. and 1.", () => {
        expect(parseAcceptLanguage("en;q=1., fr;q=0.")).toEqual([
            { tag: "en", quality: 1 },
        ]);
    });

    it("reads a quality with no leading 0, as parseAcceptHeader does", () => {
        expect(parseAcceptLanguage("en;q=.5, fr;q=.")).toEqual([
            { tag: "en", quality: 0.5 },
        ]);
    });

    it("sorts by quality and keeps header order on ties", () => {
        expect(parseAcceptLanguage("en-US,en;q=0.9,fr;q=0.8")).toEqual([
            { tag: "en-US", quality: 1 },
            { tag: "en", quality: 0.9 },
            { tag: "fr", quality: 0.8 },
        ]);
        expect(parseAcceptLanguage("en;q=0.9, fr;q=0.9")).toEqual([
            { tag: "en", quality: 0.9 },
            { tag: "fr", quality: 0.9 },
        ]);
        expect(parseAcceptLanguage("EN-us")).toEqual([
            { tag: "EN-us", quality: 1 },
        ]);
        expect(parseAcceptLanguage("*")).toEqual([{ tag: "*", quality: 1 }]);
    });

    it("drops q=0 and malformed entries", () => {
        expect(parseAcceptLanguage("en;q=0")).toEqual([]);
        expect(parseAcceptLanguage("en;q=1.5")).toEqual([]);
        expect(parseAcceptLanguage("en;q=abc")).toEqual([]);
        expect(parseAcceptLanguage("en_US")).toEqual([]);
        expect(parseAcceptLanguage("123")).toEqual([]);
        expect(parseAcceptLanguage("")).toEqual([]);
    });
});
