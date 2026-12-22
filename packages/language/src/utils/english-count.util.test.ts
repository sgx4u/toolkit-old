import { describe, expect, it } from "vitest";
import { englishOrdinal, formatEnglishCount } from "./english-count.util.js";

describe("english count", () => {
    it("formats a count and writes an ordinal", () => {
        expect(
            formatEnglishCount({ text: "apple", count: 2, locale: ["en"] }),
        ).toBe("2 apples");
        expect(
            formatEnglishCount({ text: "APPLE", count: 2, locale: ["en"] }),
        ).toBe("2 APPLES");
        expect(
            formatEnglishCount({ text: "sheep", count: 2, locale: ["en"] }),
        ).toBe("2 sheep");
        expect(
            formatEnglishCount({ text: "analysis", count: 2, locale: ["en"] }),
        ).toBe("2 analyses");
        expect(
            formatEnglishCount({ text: "analyses", count: 1, locale: ["en"] }),
        ).toBe("1 analysis");
        expect(
            formatEnglishCount({ text: "berry", count: 2, locale: ["en"] }),
        ).toBe("2 berries");
        expect(
            formatEnglishCount({ text: "berries", count: 1, locale: ["en"] }),
        ).toBe("1 berry");
        expect(
            formatEnglishCount({ text: "day", count: 2, locale: ["en"] }),
        ).toBe("2 days");
        expect(englishOrdinal(1)).toBe("1st");
        expect(englishOrdinal(11)).toBe("11th");
        expect(
            formatEnglishCount({ text: "child", count: 1, locale: ["en"] }),
        ).toBe("1 child");
        expect(
            formatEnglishCount({ text: "children", count: 2, locale: ["en"] }),
        ).toBe("2 children");
        expect(
            formatEnglishCount({ text: "city", count: 2, locale: ["en"] }),
        ).toBe("2 cities");
        expect(
            formatEnglishCount({ text: "box", count: 2, locale: ["en"] }),
        ).toBe("2 boxes");
        expect(
            formatEnglishCount({ text: "analysis", count: 2, locale: ["en"] }),
        ).toBe("2 analyses");
        expect(
            formatEnglishCount({ text: "cacti", count: 2, locale: ["en"] }),
        ).toBe("2 cacti");
        expect(
            formatEnglishCount({ text: "fireman", count: 2, locale: ["en"] }),
        ).toBe("2 firemen");
        expect(
            formatEnglishCount({ text: "iPhone", count: 2, locale: ["en"] }),
        ).toBe("2 iPhones");
        expect(
            formatEnglishCount({ text: "firemen", count: 1, locale: ["en"] }),
        ).toBe("1 fireman");
        expect(
            formatEnglishCount({ text: "bookshelf", count: 2, locale: ["en"] }),
        ).toBe("2 bookshelves");
        expect(
            formatEnglishCount({ text: "bluetooth", count: 2, locale: ["en"] }),
        ).toBe("2 bluetooths");
        expect(
            formatEnglishCount({ text: "movies", count: 1, locale: ["en"] }),
        ).toBe("1 movie");
        expect(
            formatEnglishCount({ text: "menus", count: 1, locale: ["en"] }),
        ).toBe("1 menu");
        expect(
            formatEnglishCount({ text: "glass", count: 2, locale: ["en"] }),
        ).toBe("2 glasses");
        expect(
            formatEnglishCount({ text: "glasses", count: 1, locale: ["en"] }),
        ).toBe("1 glass");
        expect(
            formatEnglishCount({ text: "bus", count: 1, locale: ["en"] }),
        ).toBe("1 bus");
        expect(
            formatEnglishCount({ text: "alias", count: 2, locale: ["en"] }),
        ).toBe("2 aliases");
        expect(
            formatEnglishCount({ text: "beach", count: 2, locale: ["en"] }),
        ).toBe("2 beaches");
        expect(
            formatEnglishCount({ text: "APPLE", count: 2, locale: ["en"] }),
        ).toBe("2 APPLES");
        expect(
            formatEnglishCount({ text: "ox", count: 2, locale: ["en"] }),
        ).toBe("2 oxen");
    });

    it("falls back when Intl refuses the locale", () => {
        const Original = Intl.NumberFormat;
        Object.defineProperty(Intl, "NumberFormat", {
            configurable: true,
            writable: true,
            value: class {
                constructor() {
                    throw new Error("refused");
                }
            },
        });
        try {
            expect(
                formatEnglishCount({
                    text: "apple",
                    count: 2,
                    locale: ["en"],
                }),
            ).toBe("2 apples");
            expect(
                formatEnglishCount({
                    text: "apple",
                    count: 0,
                    locale: ["en"],
                }),
            ).toBe("0 apples");
        } finally {
            Object.defineProperty(Intl, "NumberFormat", {
                configurable: true,
                writable: true,
                value: Original,
            });
        }
    });
});
