import { describe, expect, it } from "vitest";
import { polandHolidays } from "./poland-holidays.js";

describe("polandHolidays", () => {
    it("lists every holiday of 2010", () => {
        expect(polandHolidays(2010)).toEqual([
            { date: "2010-01-01", name: "New Year's Day" },
            { date: "2010-04-04", name: "Easter Sunday" },
            { date: "2010-04-05", name: "Easter Monday" },
            { date: "2010-05-01", name: "Labour Day" },
            { date: "2010-05-03", name: "Constitution Day" },
            { date: "2010-05-23", name: "Whit Sunday" },
            { date: "2010-06-03", name: "Corpus Christi" },
            { date: "2010-08-15", name: "Assumption Day" },
            { date: "2010-11-01", name: "All Saints' Day" },
            { date: "2010-11-11", name: "Independence Day" },
            { date: "2010-12-25", name: "Christmas Day" },
            { date: "2010-12-26", name: "Boxing Day" },
        ]);
    });

    it("lists every holiday of 2026", () => {
        expect(polandHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-01-06", name: "Epiphany" },
            { date: "2026-04-05", name: "Easter Sunday" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-01", name: "Labour Day" },
            { date: "2026-05-03", name: "Constitution Day" },
            { date: "2026-05-24", name: "Whit Sunday" },
            { date: "2026-06-04", name: "Corpus Christi" },
            { date: "2026-08-15", name: "Assumption Day" },
            { date: "2026-11-01", name: "All Saints' Day" },
            { date: "2026-11-11", name: "Independence Day" },
            { date: "2026-12-24", name: "Christmas Eve" },
            { date: "2026-12-25", name: "Christmas Day" },
            { date: "2026-12-26", name: "Boxing Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(polandHolidays(2026.5)).toBeUndefined();
        expect(polandHolidays(Number.NaN)).toBeUndefined();
        expect(polandHolidays(275_761)).toBeUndefined();
    });
});
