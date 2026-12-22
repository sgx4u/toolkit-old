import { describe, expect, it } from "vitest";
import { germanyHolidayRules } from "../data/germany-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getGermanyHolidayRules } from "./get-germany-holiday-rules.js";

describe("getGermanyHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getGermanyHolidayRules()).toBe(germanyHolidayRules);
        expect(getGermanyHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getGermanyHolidayRules(),
            })?.length,
        ).toBe(9);
    });
});
