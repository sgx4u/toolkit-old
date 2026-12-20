import { describe, expect, it } from "vitest";
import { fromExcelSerialDate } from "./from-excel-serial-date.js";
import { toExcelSerialDate } from "../to-excel-serial-date/to-excel-serial-date.js";

describe("fromExcelSerialDate", () => {
    it("maps serial 1 to 1900-01-01 and treats 60 and 61 as 1900-03-01", () => {
        expect(
            fromExcelSerialDate({ serial: 1, timeZone: "UTC" })?.toISOString(),
        ).toBe("1900-01-01T00:00:00.000Z");
        expect(
            fromExcelSerialDate({ serial: 61, timeZone: "UTC" })?.toISOString(),
        ).toBe("1900-03-01T00:00:00.000Z");
        expect(
            fromExcelSerialDate({ serial: 60, timeZone: "UTC" })?.toISOString(),
        ).toBe("1900-03-01T00:00:00.000Z");
        expect(fromExcelSerialDate(61)?.getTime()).toBe(
            fromExcelSerialDate({
                serial: 61,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            })?.getTime(),
        );
        const leapDay = fromExcelSerialDate({ serial: 60, timeZone: "UTC" });
        expect(
            toExcelSerialDate({
                date: leapDay as Date,
                timeZone: "UTC",
            }),
        ).toBe(61);
    });

    it("accepts the 1904 epoch and reads wall time in a zone", () => {
        expect(
            fromExcelSerialDate({
                serial: 0,
                timeZone: "UTC",
                dateSystem: 1904,
            })?.toISOString(),
        ).toBe("1904-01-01T00:00:00.000Z");
        expect(
            fromExcelSerialDate({
                serial: 46204,
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2026-07-01T04:00:00.000Z");
    });

    it("returns undefined for a serial before the epoch, a bad serial, or a bad date system", () => {
        expect(
            fromExcelSerialDate({ serial: 0, timeZone: "UTC" }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({
                serial: -1,
                timeZone: "UTC",
                dateSystem: 1904,
            }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({ serial: Number.NaN, timeZone: "UTC" }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({ serial: 1, dateSystem: 1899 as 1900 }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({ serial: 1, timeZone: "Mars/Base" }),
        ).toBeUndefined();
        expect(
            fromExcelSerialDate({ serial: 1e12, timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it("does not mutate a frozen arguments object", () => {
        const input = Object.freeze({ serial: 61, timeZone: "UTC" });
        expect(fromExcelSerialDate(input)?.toISOString()).toBe(
            "1900-03-01T00:00:00.000Z",
        );
        expect(input).toEqual({ serial: 61, timeZone: "UTC" });
    });

    it("moves a serial for a day the zone skipped whole to the day after", () => {
        expect(
            fromExcelSerialDate({
                serial: 40907,
                timeZone: "Pacific/Apia",
            })?.toISOString(),
        ).toBe("2011-12-30T10:00:00.000Z");
    });
});
