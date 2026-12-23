import { describe, expect, it } from "vitest";
import { denmarkHolidays } from "./denmark-holidays.js";

describe("denmarkHolidays", () => {
    it("lists every holiday of 2023", () => {
        expect(denmarkHolidays(2023)).toEqual([
            { date: "2023-01-01", name: "New Year's Day" },
            { date: "2023-04-06", name: "Maundy Thursday" },
            { date: "2023-04-07", name: "Good Friday" },
            { date: "2023-04-09", name: "Easter Sunday" },
            { date: "2023-04-10", name: "Easter Monday" },
            { date: "2023-05-05", name: "Great Prayer Day" },
            { date: "2023-05-18", name: "Ascension Day" },
            { date: "2023-05-28", name: "Whit Sunday" },
            { date: "2023-05-29", name: "Whit Monday" },
            { date: "2023-12-25", name: "Christmas Day" },
            { date: "2023-12-26", name: "Boxing Day" },
        ]);
    });

    it("lists every holiday of 2026", () => {
        expect(denmarkHolidays(2026)).toEqual([
            { date: "2026-01-01", name: "New Year's Day" },
            { date: "2026-04-02", name: "Maundy Thursday" },
            { date: "2026-04-03", name: "Good Friday" },
            { date: "2026-04-05", name: "Easter Sunday" },
            { date: "2026-04-06", name: "Easter Monday" },
            { date: "2026-05-14", name: "Ascension Day" },
            { date: "2026-05-24", name: "Whit Sunday" },
            { date: "2026-05-25", name: "Whit Monday" },
            { date: "2026-12-25", name: "Christmas Day" },
            { date: "2026-12-26", name: "Boxing Day" },
        ]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(denmarkHolidays(2026.5)).toBeUndefined();
        expect(denmarkHolidays(Number.NaN)).toBeUndefined();
        expect(denmarkHolidays(275_761)).toBeUndefined();
    });
});
