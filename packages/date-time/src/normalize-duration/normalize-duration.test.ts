import { describe, expect, it } from "vitest";
import { normalizeDuration } from "./normalize-duration.js";

describe("normalizeDuration", () => {
    it("carries 90 minutes into 1 hour and 30 minutes", () => {
        expect(normalizeDuration({ duration: { minutes: 90 } })).toEqual({
            hours: 1,
            minutes: 30,
        });
        expect(normalizeDuration({ minutes: 90 })).toEqual({
            hours: 1,
            minutes: 30,
        });
        expect(normalizeDuration({ duration: { hours: 26 } })).toEqual({
            days: 1,
            hours: 2,
        });
        expect(
            normalizeDuration({ duration: { months: 1, minutes: 90 } })?.months,
        ).toBe(1);
        expect(
            normalizeDuration({
                duration: { months: 1, days: 40 },
                relativeTo: "2026-01-31T00:00:00Z",
                timeZone: "UTC",
                largestUnit: "year",
            }),
        ).toEqual({ months: 2, days: 9 });
    });
});

describe("normalizeDuration unusable input and largest unit limits", () => {
    it("returns undefined when the duration is not usable", () => {
        expect(
            normalizeDuration({ duration: { hours: 1, days: -1 } }),
        ).toBeUndefined();
    });

    it("returns undefined for an unknown largest unit", () => {
        expect(
            normalizeDuration({
                duration: { minutes: 90 },
                largestUnit: "decade" as never,
            }),
        ).toBeUndefined();
        expect(
            normalizeDuration({
                duration: { minutes: 90 },
                largestUnit: "hours" as never,
            }),
        ).toBeUndefined();
    });

    it("returns undefined when relativeTo is not a date", () => {
        expect(
            normalizeDuration({
                duration: { months: 1 },
                relativeTo: "nope",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("does not carry hours into days when the largest unit is hours", () => {
        expect(
            normalizeDuration({
                duration: { hours: 30, minutes: 90 },
                largestUnit: "hour",
            }),
        ).toEqual({
            hours: 31,
            minutes: 30,
        });
    });

    it("carries milliseconds all the way up to days by default", () => {
        expect(
            normalizeDuration({ duration: { milliseconds: 90_061_001 } }),
        ).toEqual({
            days: 1,
            hours: 1,
            minutes: 1,
            seconds: 1,
            milliseconds: 1,
        });
    });
});

describe("normalizeDuration weeks", () => {
    it("carries days into weeks only when weeks are the largest unit", () => {
        expect(
            normalizeDuration({ duration: { days: 10 }, largestUnit: "week" }),
        ).toEqual({ weeks: 1, days: 3 });
        expect(
            normalizeDuration({
                duration: { hours: 200 },
                largestUnit: "week",
            }),
        ).toEqual({ weeks: 1, days: 1, hours: 8 });
        expect(normalizeDuration({ duration: { days: 10 } })).toEqual({
            days: 10,
        });
    });
});

describe("normalizeDuration without relativeTo and with options", () => {
    it("keeps days as days when the largest unit is a month or a year", () => {
        expect(
            normalizeDuration({ duration: { days: 40 }, largestUnit: "month" }),
        ).toEqual({ days: 40 });
        expect(
            normalizeDuration({
                duration: { hours: 200 },
                largestUnit: "year",
            }),
        ).toEqual({ days: 8, hours: 8 });
    });

    it("returns undefined for an unusable time zone even without relativeTo", () => {
        expect(
            normalizeDuration({
                duration: { minutes: 90 },
                timeZone: "Mars/Base",
            }),
        ).toBeUndefined();
    });

    it("keeps a weeks field as weeks and carries days into weeks only for week", () => {
        expect(normalizeDuration({ duration: { weeks: 1, days: 10 } })).toEqual(
            { weeks: 1, days: 10 },
        );
        expect(
            normalizeDuration({
                duration: { weeks: 1, days: 10 },
                largestUnit: "week",
            }),
        ).toEqual({ weeks: 2, days: 3 });
    });

    it("keeps a negative duration negative", () => {
        expect(normalizeDuration({ duration: { minutes: -90 } })).toEqual({
            hours: -1,
            minutes: -30,
        });
    });

    it("does not change a frozen duration or a Date used as relativeTo", () => {
        const duration = Object.freeze({ minutes: 90 });
        const relativeTo = new Date("2026-01-31T00:00:00Z");
        const time = relativeTo.getTime();

        expect(normalizeDuration(duration)).toEqual({
            hours: 1,
            minutes: 30,
        });
        expect(
            normalizeDuration({
                duration: { months: 1 },
                relativeTo,
                timeZone: "UTC",
            }),
        ).toEqual({ days: 28 });
        expect(duration).toEqual({ minutes: 90 });
        expect(relativeTo.getTime()).toBe(time);
    });
});
