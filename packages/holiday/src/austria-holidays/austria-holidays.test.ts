import { describe, expect, it } from "vitest";
import { austriaHolidays } from "./austria-holidays.js";

describe("austriaHolidays", () => {
    it("lists every holiday of 2026", () => {
        expect(austriaHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-01-06", name: "Epiphany" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-01", name: "Labour Day" },
            { date: "2026-05-14", name: "Ascension Day" },
            { date: "2026-05-25", name: "Whit Monday" },
            { date: "2026-06-04", name: "Corpus Christi" },
            { date: "2026-08-15", name: "Assumption Day" },
            { date: "2026-10-26", name: "National Day" },
            { date: "2026-11-01", name: "All Saints' Day" },
            { date: "2026-12-08", name: "Immaculate Conception" },
            { date: "2026-12-25", name: "Christmas Day" },
            { date: "2026-12-26", name: "Saint Stephen's Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(austriaHolidays(2026.5)).toBeUndefined();
        expect(austriaHolidays(Number.NaN)).toBeUndefined();
        expect(austriaHolidays(275_761)).toBeUndefined();
    });
});
