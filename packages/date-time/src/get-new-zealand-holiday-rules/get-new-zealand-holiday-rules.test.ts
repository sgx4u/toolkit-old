import { describe, expect, it } from "vitest";
import { newZealandHolidayRules } from "../data/new-zealand-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getNewZealandHolidayRules } from "./get-new-zealand-holiday-rules.js";

describe("getNewZealandHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getNewZealandHolidayRules()).toBe(newZealandHolidayRules);
        expect(getNewZealandHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getNewZealandHolidayRules(),
            })?.length,
        ).toBe(11);
    });
});
