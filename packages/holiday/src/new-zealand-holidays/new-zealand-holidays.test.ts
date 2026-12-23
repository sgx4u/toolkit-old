import { describe, expect, it } from "vitest";
import { newZealandHolidays } from "./new-zealand-holidays.js";

describe("newZealandHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(newZealandHolidays(2026)).toHaveLength(11);
        expect(
            newZealandHolidays(2026)?.find(
                (holiday) => holiday.name === "Matariki",
            ),
        ).toEqual({ date: "2026-07-10", name: "Matariki" });
    });

    it.each([
        [2022, "2022-06-06", "Queen's Birthday"],
        [2023, "2023-06-05", "King's Birthday"],
    ])("names the June birthday of %i", (year, date, name) => {
        expect(newZealandHolidays(year)).toContainEqual({ date, name });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(newZealandHolidays(2026.5)).toBeUndefined();
        expect(newZealandHolidays(Number.NaN)).toBeUndefined();
        expect(newZealandHolidays(275_761)).toBeUndefined();
    });
});
