import { describe, expect, it } from "vitest";
import {
    isoWeekOfDate,
    isoWeeksInYear,
    localeWeekInfo,
    stepToWeekday,
    weekOfDate,
    weekOfMonth,
} from "./week.util.js";

describe("week helpers", () => {
    it("counts ISO weeks and the week of a month", () => {
        expect(isoWeeksInYear(2020)).toBe(53);
        expect(isoWeeksInYear(2021)).toBe(52);
        expect(isoWeekOfDate({ year: 2026, month: 1, day: 1 })).toEqual({
            week: 1,
            weekYear: 2026,
        });
        expect(
            weekOfMonth({
                year: 2026,
                month: 11,
                day: 26,
                weekStartsOn: 1,
            }),
        ).toBe(5);
        expect(
            weekOfDate({
                year: 2026,
                month: 1,
                day: 1,
                weekStartsOn: 1,
                minimumDaysInFirstWeek: 4,
            }).week,
        ).toBe(1);
    });

    it("reads locale week rules, including a region override and an unusable tag", () => {
        expect(localeWeekInfo("en-US").firstDay).toBeGreaterThan(0);
        expect(localeWeekInfo("en-US-u-rg-gbzzzz").firstDay).toBeGreaterThan(0);
        expect(localeWeekInfo("de").weekendDays.length).toBeGreaterThan(0);
        expect(localeWeekInfo("not a locale").firstDay).toBe(1);
        expect(localeWeekInfo().firstDay).toBeGreaterThan(0);
    });

    it("steps to the next and previous weekday", () => {
        expect(
            stepToWeekday({
                weekdayArguments: {
                    date: "2026-11-26T15:00:00Z",
                    weekday: 1,
                    timeZone: "UTC",
                },
                direction: 1,
            })?.toISOString(),
        ).toBe("2026-11-30T00:00:00.000Z");
        expect(
            stepToWeekday({
                weekdayArguments: {
                    date: "2026-11-26T15:00:00Z",
                    weekday: 1,
                    timeZone: "UTC",
                },
                direction: -1,
            })?.toISOString(),
        ).toBe("2026-11-23T00:00:00.000Z");
    });
});
