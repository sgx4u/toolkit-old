import { describe, expect, it } from "vitest";
import { indiaHolidays } from "./india-holidays.js";

describe("indiaHolidays", () => {
    it("returns observed dates that can be passed as holidays", () => {
        const holidays = indiaHolidays(2026);
        expect(
            holidays?.find((holiday) => holiday.name === "Republic Day"),
        ).toEqual({ date: "2026-01-26", name: "Republic Day" });
        expect(holidays?.find((holiday) => holiday.name === "Holi")).toEqual({
            date: "2026-03-04",
            name: "Holi",
        });
    });

    it("lists all nine holidays in each year the tables cover", () => {
        for (let year = 2025; year <= 2030; year++) {
            expect(indiaHolidays(year)).toHaveLength(9);
        }
    });

    it("returns undefined for a year the festival tables do not cover", () => {
        expect(indiaHolidays(2024)).toBeUndefined();
        expect(indiaHolidays(2031)).toBeUndefined();
    });

    it("returns undefined when the year is not an integer", () => {
        expect(indiaHolidays(2026.5)).toBeUndefined();
        expect(indiaHolidays(Number.NaN)).toBeUndefined();
        expect(indiaHolidays(275_761)).toBeUndefined();
    });
});
