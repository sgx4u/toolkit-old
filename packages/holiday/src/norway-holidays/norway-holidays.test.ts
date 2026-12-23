import { describe, expect, it } from "vitest";
import { norwayHolidays } from "./norway-holidays.js";

describe("norwayHolidays", () => {
    it("lists every holiday of 2026", () => {
        expect(norwayHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-04-02", name: "Maundy Thursday" },
            { date: "2026-04-03", name: "Good Friday" },
            { date: "2026-04-05", name: "Easter Sunday" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-01", name: "Labour Day" },
            { date: "2026-05-14", name: "Ascension Day" },
            { date: "2026-05-17", name: "Constitution Day" },
            { date: "2026-05-24", name: "Whit Sunday" },
            { date: "2026-05-25", name: "Whit Monday" },
            { date: "2026-12-25", name: "Christmas Day" },
            { date: "2026-12-26", name: "Boxing Day" },
        ]);
    });

    it("lists every holiday of 2027", () => {
        expect(norwayHolidays(2027)).toEqual([
            { date: "2027-01-01", name: "New Year's Day" },
            { date: "2027-03-25", name: "Maundy Thursday" },
            { date: "2027-03-26", name: "Good Friday" },
            { date: "2027-03-28", name: "Easter Sunday" },
            { date: "2027-03-29", name: "Easter Monday" },
            { date: "2027-05-01", name: "Labour Day" },
            { date: "2027-05-06", name: "Ascension Day" },
            { date: "2027-05-16", name: "Whit Sunday" },
            { date: "2027-05-17", name: "Constitution Day" },
            { date: "2027-05-17", name: "Whit Monday" },
            { date: "2027-12-25", name: "Christmas Day" },
            { date: "2027-12-26", name: "Boxing Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(norwayHolidays(2026.5)).toBeUndefined();
        expect(norwayHolidays(Number.NaN)).toBeUndefined();
        expect(norwayHolidays(275_761)).toBeUndefined();
    });
});
