import { describe, expect, it, vi } from "vitest";
import { formatRelativeTime } from "./format-relative-time.js";

describe("formatRelativeTime", () => {
    const now = "2026-01-15T12:00:00Z";

    it("picks a unit and formats it", () => {
        expect(
            formatRelativeTime({
                date: "2026-01-04T00:00:00Z",
                now: "2026-01-01T00:00:00Z",
                locale: "en",
            }),
        ).toBe("in 3 days");
        expect(
            formatRelativeTime({
                date: "2026-01-01T03:00:00Z",
                now: "2026-01-01T00:00:00Z",
                locale: "en",
                unit: "hour",
            }),
        ).toBe("in 3 hours");
        expect(
            formatRelativeTime({
                date: "2026-01-18T12:00:00Z",
                now,
                locale: "en",
                style: "narrow",
            }),
        ).toBe("in 3d");
        expect(
            formatRelativeTime({
                date: "2026-01-14T12:00:00Z",
                now,
                locale: "en",
                numeric: "always",
            }),
        ).toBe("1 day ago");
        expect(
            formatRelativeTime({
                date: "2026-01-15T12:00:00.500Z",
                now,
                locale: "en",
                unit: "millisecond",
            }),
        ).toBe("500 milliseconds");
        expect(formatRelativeTime("2026-01-18T12:00:00Z")).toBe(
            formatRelativeTime({ date: "2026-01-18T12:00:00Z" }),
        );
    });

    it("uses the system clock when now is omitted", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));
        try {
            expect(
                formatRelativeTime({
                    date: "2026-11-26T12:00:00Z",
                    unit: "hour",
                    locale: "en",
                }),
            ).toBe("in 2 hours");
        } finally {
            vi.useRealTimers();
        }
    });

    it("reads a date-only string in the zone", () => {
        expect(
            formatRelativeTime({
                date: "2026-01-03",
                now: "2026-01-03T02:00:00Z",
                unit: "hour",
                locale: "en",
                timeZone: "America/New_York",
            }),
        ).toBe("in 3 hours");
    });

    it("returns undefined for an unusable date, option, locale, or zone", () => {
        expect(formatRelativeTime({ date: "nope", now })).toBeUndefined();
        expect(
            formatRelativeTime({
                date: now,
                now,
                style: "wide" as "long",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeTime({
                date: now,
                now,
                locale: "not a tag",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeTime({
                date: now,
                now,
                timeZone: "Not/AZone",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeTime({
                date: now,
                now,
                unit: "fortnight" as "day",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeTime({
                date: now,
                now,
                numeric: "sometimes" as "auto",
            }),
        ).toBeUndefined();
        expect(formatRelativeTime({ date: now, now: "nope" })).toBeUndefined();
    });

    it("does not mutate a frozen arguments object or a Date", () => {
        const date = new Date("2026-01-18T12:00:00Z");
        const time = date.getTime();
        const input = Object.freeze({
            date,
            now,
            locale: "en",
        });
        expect(formatRelativeTime(input)).toBe("in 3 days");
        expect(date.getTime()).toBe(time);
    });
});
