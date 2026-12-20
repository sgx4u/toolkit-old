import { describe, expect, it, vi } from "vitest";
import { formatRelativeCalendarDay } from "./format-relative-calendar-day.js";

const zone = { timeZone: "UTC", locale: "en" };

describe("formatRelativeCalendarDay", () => {
    it("says today, yesterday, a weekday, and a full date", () => {
        const now = "2026-01-02T12:00:00Z";
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T17:00:00Z",
                ...zone,
                now,
            }),
        ).toBe("Today at 5:00 PM");
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-01T17:00:00Z",
                ...zone,
                now,
            }),
        ).toBe("Yesterday at 5:00 PM");
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-06T17:00:00Z",
                ...zone,
                now,
            }),
        ).toBe("Tuesday at 5:00 PM");
        expect(
            formatRelativeCalendarDay({
                date: "2024-03-10T07:30:00Z",
                now: "2024-03-10T16:00:00Z",
                timeZone: "America/New_York",
                locale: "en-US",
            }),
        ).toBe("Today at 3:30 AM");
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T17:00:00Z",
                ...zone,
                now,
                timeStyle: "medium",
            }),
        ).toBe("Today at 5:00:00 PM");
        expect(
            formatRelativeCalendarDay({
                date: "2026-02-01T17:00:00Z",
                ...zone,
                now,
            }),
        ).toBe("Feb 1, 2026, 5:00 PM");
        expect(formatRelativeCalendarDay("2026-01-02T17:00:00Z")).toBe(
            formatRelativeCalendarDay({ date: "2026-01-02T17:00:00Z" }),
        );
    });

    it("joins the day and the time in the locale", () => {
        expect(
            formatRelativeCalendarDay({
                date: "2026-12-11T17:00:00Z",
                locale: "de",
                now: "2026-12-12T10:00:00Z",
                timeZone: "UTC",
            }),
        ).toBe("Gestern um 17:00");
    });

    it("uses the system clock when now is omitted", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-11-26T10:00:00Z"));
        try {
            expect(
                formatRelativeCalendarDay({
                    date: "2026-11-26T12:00:00Z",
                    locale: "en",
                    timeZone: "UTC",
                }),
            ).toBe("Today at 12:00 PM");
        } finally {
            vi.useRealTimers();
        }
    });

    it("returns undefined for an unknown time style, a bad locale, or an unusable date", () => {
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T00:00:00Z",
                now: "2026-01-02T00:00:00Z",
                timeStyle: "long" as "short",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeCalendarDay({
                date: "nope",
                now: "2026-01-02T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T00:00:00Z",
                locale: "not a tag",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T00:00:00Z",
                timeZone: "Not/AZone",
            }),
        ).toBeUndefined();
        expect(
            formatRelativeCalendarDay({
                date: "2026-01-02T00:00:00Z",
                now: "nope",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("does not mutate a frozen arguments object or a Date", () => {
        const date = new Date("2026-01-02T17:00:00Z");
        const time = date.getTime();
        const input = Object.freeze({
            date,
            now: "2026-01-02T12:00:00Z",
            timeZone: "UTC",
            locale: "en",
        });
        expect(formatRelativeCalendarDay(input)).toBe("Today at 5:00 PM");
        expect(date.getTime()).toBe(time);
    });
});
