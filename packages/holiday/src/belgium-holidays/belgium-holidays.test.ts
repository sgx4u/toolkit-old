import { describe, expect, it } from "vitest";
import { belgiumHolidays } from "./belgium-holidays.js";

describe("belgiumHolidays", () => {
    it("lists every holiday of 2026", () => {
        expect(belgiumHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-01", name: "Labour Day" },
            { date: "2026-05-14", name: "Ascension Day" },
            { date: "2026-05-25", name: "Whit Monday" },
            { date: "2026-07-21", name: "National Day" },
            { date: "2026-08-15", name: "Assumption Day" },
            { date: "2026-11-01", name: "All Saints' Day" },
            { date: "2026-11-11", name: "Armistice Day" },
            { date: "2026-12-25", name: "Christmas Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(belgiumHolidays(2026.5)).toBeUndefined();
        expect(belgiumHolidays(Number.NaN)).toBeUndefined();
        expect(belgiumHolidays(275_761)).toBeUndefined();
    });
});
