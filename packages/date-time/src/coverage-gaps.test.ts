import { describe, expect, it } from "vitest";
import {
    createDate,
    formatDate,
    formatIsoDateTime,
    formatTimeZoneName,
    fromExcelSerialDate,
    getMonthNames,
    getWeekdayNames,
    isHoliday,
    parseLocaleDate,
    parseTimeOfDay,
    roundDuration,
} from "./index.js";

describe("coverage gaps", () => {
    it("returns undefined for an unknown ISO precision", () => {
        expect(
            formatIsoDateTime({
                date: "2026-11-26T12:00:00Z",
                timeZone: "UTC",
                precision: "hour" as "minute",
            }),
        ).toBeUndefined();
    });

    it("returns a named miss when holidays cannot be read", () => {
        expect(
            isHoliday({
                date: "2026-01-26T00:00:00Z",
                holidays: ["2024-02-30"],
                includeName: true,
                timeZone: "UTC",
            }),
        ).toEqual({ isHoliday: false });
        expect(
            isHoliday({
                date: "2026-01-26T00:00:00Z",
                holidays: ["2026-01-26"],
                includeName: true,
                timeZone: "Not/AZone",
            }),
        ).toEqual({ isHoliday: false });
    });

    it("returns undefined when createDate has no year", () => {
        expect(
            createDate({ year: Number.NaN, timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it("reads 12-hour business-style times and locale week tokens", () => {
        expect(parseTimeOfDay("12:00 am")?.hour).toBe(0);
        expect(parseTimeOfDay("12:00 pm")?.hour).toBe(12);
        expect(parseTimeOfDay("13:00 pm")).toBeUndefined();
        expect(
            formatDate({
                date: "2026-11-26T12:00:00Z",
                pattern: "ww YYYY",
                locale: "en-US",
                timeZone: "UTC",
            }),
        ).toBeDefined();
        expect(
            formatDate({
                date: "2026-11-26T12:00:00Z",
                pattern: "ww",
                locale: "en-US-u-rg-gbzzzz",
                timeZone: "UTC",
            }),
        ).toBeDefined();
        expect(
            formatDate({
                date: "2026-11-26T12:00:00.123Z",
                pattern: "S SS SSS EEEE",
                locale: "en-US",
                timeZone: "UTC",
            }),
        ).toBeDefined();
        expect(
            formatDate({
                date: "2026-11-26T12:00:00Z",
                pattern: "MMMM",
                locale: "ja",
                timeZone: "UTC",
            }),
        ).toBeDefined();
    });

    it("covers remaining option misses", () => {
        expect(
            formatTimeZoneName({ timeZone: "UTC", style: "wide" as "long" }),
        ).toBeUndefined();
        expect(
            getMonthNames({ locale: "en-US", width: "wide" as "long" }),
        ).toBeUndefined();
        expect(
            getWeekdayNames({ locale: "en-US", width: "wide" as "long" }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({ serial: Number.NaN, timeZone: "UTC" }),
        ).toBeUndefined();
        expect(
            parseLocaleDate({
                value: "not a date",
                locale: "en-US",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            roundDuration({
                duration: { hours: 1 },
                smallestUnit: "hour",
                mode: "sideways" as "nearest",
                relativeTo: "2026-11-26T00:00:00Z",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });
});
