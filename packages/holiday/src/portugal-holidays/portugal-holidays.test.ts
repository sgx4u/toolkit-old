import { describe, expect, it } from "vitest";
import { portugalHolidays } from "./portugal-holidays.js";

describe("portugalHolidays", () => {
    it("lists every holiday of 2013", () => {
        expect(portugalHolidays(2013)).toEqual([
            { date: "2013-01-01", name: "New Year's Day" },
            { date: "2013-03-29", name: "Good Friday" },
            { date: "2013-03-31", name: "Easter Sunday" },
            { date: "2013-04-25", name: "Freedom Day" },
            { date: "2013-05-01", name: "Labour Day" },
            { date: "2013-06-10", name: "Portugal Day" },
            { date: "2013-08-15", name: "Assumption Day" },
            { date: "2013-12-08", name: "Immaculate Conception" },
            { date: "2013-12-25", name: "Christmas Day" },
        ]);
    });

    it("lists every holiday of 2026", () => {
        expect(portugalHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-04-03", name: "Good Friday" },
            { date: "2026-04-05", name: "Easter Sunday" },
            { date: "2026-04-25", name: "Freedom Day" },
            { date: "2026-05-01", name: "Labour Day" },
            { date: "2026-06-04", name: "Corpus Christi" },
            { date: "2026-06-10", name: "Portugal Day" },
            { date: "2026-08-15", name: "Assumption Day" },
            { date: "2026-10-05", name: "Republic Day" },
            { date: "2026-11-01", name: "All Saints' Day" },
            { date: "2026-12-01", name: "Restoration of Independence" },
            { date: "2026-12-08", name: "Immaculate Conception" },
            { date: "2026-12-25", name: "Christmas Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(portugalHolidays(2026.5)).toBeUndefined();
        expect(portugalHolidays(Number.NaN)).toBeUndefined();
        expect(portugalHolidays(275_761)).toBeUndefined();
    });
});
