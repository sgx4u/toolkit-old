import { describe, expect, it } from "vitest";
import { unitedStatesHolidayRules } from "../data/united-states-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getUnitedStatesHolidayRules } from "./get-united-states-holiday-rules.js";

describe("getUnitedStatesHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getUnitedStatesHolidayRules()).toBe(unitedStatesHolidayRules);
        expect(getUnitedStatesHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getUnitedStatesHolidayRules(),
            })?.length,
        ).toBe(11);
    });
});
