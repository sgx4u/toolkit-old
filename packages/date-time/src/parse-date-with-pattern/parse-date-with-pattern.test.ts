import { describe, expect, it, vi } from "vitest";
import { formatDate } from "../format-date/format-date.js";
import { parseDateWithPattern } from "./parse-date-with-pattern.js";

describe("parseDateWithPattern", () => {
    it("round-trips a padded numeric pattern and rejects an impossible day", () => {
        const pattern = "yyyy-MM-dd HH:mm:ss.SSS";
        const instant = new Date("2026-11-26T03:30:15.250Z");
        const text = formatDate({ date: instant, pattern, timeZone: "UTC" });
        expect(text).toBeDefined();
        expect(
            parseDateWithPattern({
                value: text as string,
                pattern,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe(instant.toISOString());
        expect(
            parseDateWithPattern({
                value: "2026-02-30",
                pattern: "yyyy-MM-dd",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "November 26, 2026",
                pattern: "MMMM d, yyyy",
                timeZone: "UTC",
                locale: "en-US",
            })?.toISOString(),
        ).toBe("2026-11-26T00:00:00.000Z");
        expect(
            parseDateWithPattern({
                value: "3:30 PM",
                pattern: "h:mm a",
                timeZone: "UTC",
                locale: "en-US",
                referenceDate: "2026-11-26T00:00:00Z",
            })?.toISOString(),
        ).toBe("2026-11-26T15:30:00.000Z");
        expect(
            parseDateWithPattern({
                value: "2026-11-26 03:30",
                pattern: "yyyy-MM-dd HH:mm",
                timeZone: "Asia/Kolkata",
            })?.toISOString(),
        ).toBe("2026-11-25T22:00:00.000Z");
    });

    it("takes missing date fields from referenceDate and zeroes the time", () => {
        expect(
            parseDateWithPattern({
                value: "2026",
                pattern: "yyyy",
                referenceDate: "2030-06-15T12:00:00Z",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-06-15T00:00:00.000Z");
    });

    it("takes the year from the system clock when no referenceDate is given", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2031-06-15T12:00:00Z"));
        try {
            expect(
                parseDateWithPattern({
                    value: "07-04",
                    pattern: "MM-dd",
                    timeZone: "UTC",
                })?.toISOString(),
            ).toBe("2031-07-04T00:00:00.000Z");
        } finally {
            vi.useRealTimers();
        }
    });

    it("returns undefined for a skipped wall time when disambiguation rejects it", () => {
        expect(
            parseDateWithPattern({
                value: "2024-03-10 02:30",
                pattern: "yyyy-MM-dd HH:mm",
                timeZone: "America/New_York",
                disambiguation: "reject",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "2024-03-10 02:30",
                pattern: "yyyy-MM-dd HH:mm",
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2024-03-10T07:30:00.000Z");
    });

    it("reads tokens, names, and the year of the era", () => {
        const read = (value: string, pattern: string) =>
            parseDateWithPattern({
                value,
                pattern,
                referenceDate: "2026-06-15T12:00:00Z",
                timeZone: "UTC",
                locale: "en-US",
            })?.toISOString();
        expect(read("930", "Hmm")).toBe("2026-06-15T09:30:00.000Z");
        expect(read("0:30 AM", "K:mm a")).toBe("2026-06-15T00:30:00.000Z");
        expect(read("J 5, 2026", "MMMMM d, yyyy")).toBeUndefined();
        expect(read("BC 5", "G y")).toBe("-000004-06-15T00:00:00.000Z");
        expect(read("AD 0", "G y")).toBeUndefined();
        expect(read("Nov 26, 2026", "MMM d, yyyy")).toBe(
            "2026-11-26T00:00:00.000Z",
        );
    });

    it("returns undefined for unusable options, tokens, and a long pattern", () => {
        expect(
            parseDateWithPattern({
                value: "2026",
                pattern: "yyyy",
                referenceDate: "nope",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "2026",
                pattern: "QQQQQ",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "2026 1",
                pattern: "yyyy yy",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "nope",
                pattern: "yyyy-MM-dd",
                disambiguation: "sometimes" as "reject",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "1x".repeat(1000),
                pattern: "d'x'".repeat(1000),
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            parseDateWithPattern({
                value: "1x".repeat(250),
                pattern: "d'x'".repeat(250),
                timeZone: "UTC",
            }),
        ).toBeInstanceOf(Date);
    });

    it("fails fast on a long hostile input", () => {
        const started = Date.now();
        expect(
            parseDateWithPattern({
                value: "9".repeat(50_000),
                pattern: "yyyy-MM-dd",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(Date.now() - started).toBeLessThan(3_000);
    });

    it("does not mutate a frozen arguments object", () => {
        const input = Object.freeze({
            value: "2026-11-26",
            pattern: "yyyy-MM-dd",
            timeZone: "UTC",
        });
        expect(parseDateWithPattern(input)?.toISOString()).toBe(
            "2026-11-26T00:00:00.000Z",
        );
        expect(input).toEqual({
            value: "2026-11-26",
            pattern: "yyyy-MM-dd",
            timeZone: "UTC",
        });
    });
});
