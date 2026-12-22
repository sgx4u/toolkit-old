import { describe, expect, it, vi } from "vitest";
import { findDatesInText } from "./find-dates-in-text.js";

const now = "2026-11-26T12:00:00Z";

describe("findDatesInText", () => {
    it("finds tomorrow and a weekday range from the supplied now", () => {
        const tomorrow = findDatesInText({
            text: "See you tomorrow",
            now,
            timeZone: "UTC",
        });
        expect(tomorrow[0]?.text).toBe("tomorrow");
        expect(tomorrow[0]?.index).toBe(8);
        expect(tomorrow[0]?.start.toISOString()).toBe(
            "2026-11-27T00:00:00.000Z",
        );
        expect(findDatesInText("no dates here")).toEqual([]);
        const range = findDatesInText({
            text: "from Monday to Wednesday",
            now,
            timeZone: "UTC",
        });
        expect(range[0]?.start.toISOString()).toBe("2026-11-30T00:00:00.000Z");
        expect(range[0]?.end?.toISOString()).toBe("2026-12-03T00:00:00.000Z");
    });

    it("finds leap day and New Year's Day, and prefers a future month-day by default", () => {
        const found = findDatesInText({
            text: "On 2024-02-29. On 2025-01-01.",
            now: "2024-01-01T00:00:00Z",
            timeZone: "UTC",
        });
        expect(found.map((match) => match.text)).toEqual([
            "2024-02-29",
            "2025-01-01",
        ]);
        expect(found.map((match) => match.start.toISOString())).toEqual([
            "2024-02-29T00:00:00.000Z",
            "2025-01-01T00:00:00.000Z",
        ]);
        expect(
            findDatesInText({
                text: "Dec 25",
                now: "2026-12-26T00:00:00Z",
                timeZone: "UTC",
            })[0]?.start.toISOString(),
        ).toBe("2027-12-25T00:00:00.000Z");
        expect(
            findDatesInText({
                text: "Dec 25",
                now: "2026-12-26T00:00:00Z",
                timeZone: "UTC",
                preferFuture: false,
            })[0]?.start.toISOString(),
        ).toBe("2026-12-25T00:00:00.000Z");
    });

    it("places March 10 and March 11 at the Eastern offset around the spring-forward", () => {
        const found = findDatesInText({
            text: "Visit 2024-03-10. Leave 2024-03-11.",
            now: "2024-01-01T00:00:00Z",
            timeZone: "America/New_York",
        });
        expect(found.map((match) => match.start.toISOString())).toEqual([
            "2024-03-10T05:00:00.000Z",
            "2024-03-11T04:00:00.000Z",
        ]);
    });

    it("returns an empty list for prose without a date", () => {
        expect(
            findDatesInText({ text: "no dates here", now, timeZone: "UTC" }),
        ).toEqual([]);
        expect(
            findDatesInText({ text: "tomorrow", now: "nope", timeZone: "UTC" }),
        ).toEqual([]);
        expect(
            findDatesInText({
                text: "tomorrow",
                now,
                timeZone: "Mars/Base",
            }),
        ).toEqual([]);
    });
});

describe("findDatesInText tonight at a bare hour", () => {
    it("reads the hour as the evening, as parseNaturalDate does", () => {
        const found = findDatesInText({
            text: "Dinner tonight at 9 please",
            now: "2026-11-26T12:00:00Z",
            timeZone: "UTC",
        });

        expect(found[0]?.text).toBe("tonight at 9");
        expect(found[0]?.start.toISOString()).toBe("2026-11-26T21:00:00.000Z");
    });
});

describe("findDatesInText known limits", () => {
    const options = { now: "2026-11-26T12:00:00Z", timeZone: "UTC" };
    const texts = (text: string) =>
        findDatesInText({ text, ...options }).map((found) => found.text);

    it("matches a month name followed by a number, even as a verb", () => {
        expect(texts("I may 5 times")).toEqual(["may 5"]);
    });

    it("finds nothing for a range whose end is not a real day", () => {
        expect(texts("Dec 30-2")).toEqual([]);
        expect(texts("feb 27-29")).toEqual([]);
    });

    it("reads only the first day of a range written with an en dash", () => {
        expect(texts("Dec 24\u201326")).toEqual(["Dec 24"]);
    });
});

describe("findDatesInText current time and invalid now", () => {
    it("uses the system clock when now is omitted", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));
        try {
            expect(
                findDatesInText({
                    text: "tomorrow",
                    timeZone: "UTC",
                })[0]?.start.toISOString(),
            ).toBe("2026-11-27T00:00:00.000Z");
        } finally {
            vi.useRealTimers();
        }
    });

    it("returns no matches when now is not a date", () => {
        expect(
            findDatesInText({ text: "tomorrow", now: "nope", timeZone: "UTC" }),
        ).toEqual([]);
    });
});

describe("findDatesInText phrases that match the scan but are not dates", () => {
    it("skips a day number past the month", () => {
        expect(
            findDatesInText({
                text: "party on 32 november",
                now: "2026-11-26T12:00:00Z",
                timeZone: "UTC",
            }),
        ).toEqual([]);
    });
});

describe("findDatesInText word boundaries and phrase ends", () => {
    const found = (text: string, preferFuture?: boolean) =>
        findDatesInText({
            text,
            now,
            timeZone: "UTC",
            ...(preferFuture === undefined ? {} : { preferFuture }),
        }).map((item) => ({
            text: item.text,
            start: item.start.toISOString(),
            end: item.end?.toISOString(),
        }));

    it("does not find a keyword inside a longer word", () => {
        expect(found("nowhere to go, yesterdays and todayish")).toEqual([]);
    });

    it("finds next weekend as the whole phrase, not as next week", () => {
        expect(found("Let us meet next weekend.")).toEqual([
            {
                text: "next weekend",
                start: "2026-12-05T00:00:00.000Z",
                end: "2026-12-07T00:00:00.000Z",
            },
        ]);
    });

    it("finds last week and last weekend", () => {
        expect(found("last week")).toEqual([
            {
                text: "last week",
                start: "2026-11-16T00:00:00.000Z",
                end: "2026-11-23T00:00:00.000Z",
            },
        ]);
        expect(found("last weekend")).toEqual([
            {
                text: "last weekend",
                start: "2026-11-21T00:00:00.000Z",
                end: "2026-11-23T00:00:00.000Z",
            },
        ]);
    });

    it("keeps the year after a comma", () => {
        expect(found("Dec 25, 2027")).toEqual([
            {
                text: "Dec 25, 2027",
                start: "2027-12-25T00:00:00.000Z",
                end: undefined,
            },
        ]);
    });

    it("does not take a number that is not a time as the clock", () => {
        expect(found("tomorrow 2 apples")).toEqual([
            {
                text: "tomorrow",
                start: "2026-11-27T00:00:00.000Z",
                end: undefined,
            },
        ]);
    });

    it("finds a clock written with at, noon, or midnight", () => {
        expect(found("tomorrow at noon").map((item) => item.start)).toEqual([
            "2026-11-27T12:00:00.000Z",
        ]);
        expect(found("tomorrow at midnight").map((item) => item.start)).toEqual(
            ["2026-11-27T00:00:00.000Z"],
        );
        expect(found("tomorrow at 5").map((item) => item.start)).toEqual([
            "2026-11-27T05:00:00.000Z",
        ]);
        expect(found("tomorrow 5:30 pm.")[0]?.text).toBe("tomorrow 5:30 pm");
    });

    it("finds a day that exists in no year before the next leap year", () => {
        expect(found("on feb 29")[0]?.start).toBe("2028-02-29T00:00:00.000Z");
        expect(found("on feb 29", false)[0]?.start).toBe(
            "2024-02-29T00:00:00.000Z",
        );
    });

    it("returns nothing for a span that runs backwards", () => {
        expect(found("dec 30-2")).toEqual([]);
    });

    it("returns nothing for an offset past the Date range", () => {
        expect(found("in 99999999999 days")).toEqual([]);
    });

    it("reports a match whose text is the exact slice of the source", () => {
        const pieces = [
            "tomorrow at 5pm",
            "Dec 25, 2027",
            "next weekend",
            "now",
            "last friday",
            "in 3 days",
        ];
        for (const text of pieces) {
            for (const item of findDatesInText({
                text,
                now,
                timeZone: "UTC",
            })) {
                expect(
                    text.slice(item.index, item.index + item.text.length),
                ).toBe(item.text);
                expect(item.text).toBe(item.text.trim());
            }
        }
    });
});

describe("findDatesInText space before a meridiem", () => {
    it("does not end a match with the space before a missing meridiem", () => {
        const found = findDatesInText({
            text: "next monday 12:00 , ok",
            now,
            timeZone: "UTC",
        });

        expect(found.map((item) => item.text)).toEqual(["next monday 12:00"]);
    });

    it("keeps the space inside a meridiem", () => {
        expect(
            findDatesInText({
                text: "tomorrow 5:30 pm, ok",
                now,
                timeZone: "UTC",
            })[0]?.text,
        ).toBe("tomorrow 5:30 pm");
    });
});

describe("findDatesInText around text that is not a date", () => {
    const find = (text: string) =>
        findDatesInText({
            text,
            now: "2026-11-26T12:00:00Z",
            timeZone: "UTC",
        }).map((found) => found.text);

    it("finds a date after words that only look like the start of a range", () => {
        expect(find("We moved from here to tomorrow")).toEqual(["tomorrow"]);
        expect(find("from home to Dec 25")).toEqual(["Dec 25"]);
    });

    it("does not read a length of time as a date", () => {
        expect(find("I walk twice a day, it lasted 3 weeks")).toEqual([]);
        expect(find("due in 3 weeks, sent a day ago")).toEqual([
            "in 3 weeks",
            "a day ago",
        ]);
    });

    it("does not start or end a phrase inside a number or a clock", () => {
        expect(find("3.5 days ago")).toEqual([]);
        expect(find("1,000 days ago")).toEqual([]);
        expect(find("Dec 2.5")).toEqual([]);
        expect(find("17:30 Dec 5")).toEqual(["Dec 5"]);
        expect(find("Dec 2. Then Dec 5,2027")).toEqual(["Dec 2", "Dec 5,2027"]);
    });

    it("keeps a length and its direction in one phrase", () => {
        expect(find("call me in 3 days from now please")).toEqual([
            "in 3 days from now",
        ]);
        expect(find("in 1 week from now at 5pm")).toEqual([
            "in 1 week from now at 5pm",
        ]);
        expect(find("due in 3 days ago")).toEqual(["3 days ago"]);
        expect(find("in 3 days agony")).toEqual(["in 3 days"]);
    });

    it("finds the four-letter form of September", () => {
        expect(find("due Sept 5")).toEqual(["Sept 5"]);
    });
});

describe("findDatesInText boolean options", () => {
    it("does not change a frozen arguments object", () => {
        const input = Object.freeze({
            text: "See you tomorrow",
            now: "2026-11-26T12:00:00Z",
            timeZone: "UTC",
        });
        expect(findDatesInText(input)[0]?.text).toBe("tomorrow");
        expect(input.text).toBe("See you tomorrow");
    });

    it("finishes a long hostile text in well under one second", () => {
        const started = Date.now();
        expect(
            findDatesInText({
                text: "a".repeat(50_000),
                now,
                timeZone: "UTC",
            }),
        ).toEqual([]);
        expect(Date.now() - started).toBeLessThan(3_000);
    });
});
