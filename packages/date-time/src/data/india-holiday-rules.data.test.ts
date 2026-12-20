import { describe, expect, it } from "vitest";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { indiaHolidayRules } from "./india-holiday-rules.data.js";

describe("indiaHolidayRules", () => {
    it("places the 2026 national dates", () => {
        const india = getHolidaysInYear({
            year: 2026,
            rules: indiaHolidayRules,
        });
        expect(india).toBeDefined();
        expect(
            india!.find((holiday) => holiday.name === "Republic Day")?.date,
        ).toEqual({
            year: 2026,
            month: 1,
            day: 26,
        });
        expect(india!.find((holiday) => holiday.name === "Holi")?.date).toEqual(
            {
                year: 2026,
                month: 3,
                day: 4,
            },
        );
        expect(
            india!.find((holiday) => holiday.name === "Diwali")?.date,
        ).toEqual({
            year: 2026,
            month: 11,
            day: 8,
        });
        expect(
            getHolidaysInYear({ year: 2031, rules: indiaHolidayRules })?.some(
                (holiday) => holiday.name === "Holi",
            ),
        ).toBe(false);
    });
});
