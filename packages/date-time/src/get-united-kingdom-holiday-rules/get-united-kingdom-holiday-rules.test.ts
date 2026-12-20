import { describe, expect, it } from "vitest";
import { unitedKingdomHolidayRules } from "../data/united-kingdom-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getUnitedKingdomHolidayRules } from "./get-united-kingdom-holiday-rules.js";

describe("getUnitedKingdomHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getUnitedKingdomHolidayRules()).toBe(unitedKingdomHolidayRules);
        expect(getUnitedKingdomHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getUnitedKingdomHolidayRules(),
            })?.length,
        ).toBe(8);
    });
});
