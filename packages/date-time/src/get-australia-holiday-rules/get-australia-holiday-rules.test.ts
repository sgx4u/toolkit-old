import { describe, expect, it } from "vitest";
import { australiaHolidayRules } from "../data/australia-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getAustraliaHolidayRules } from "./get-australia-holiday-rules.js";

describe("getAustraliaHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getAustraliaHolidayRules()).toBe(australiaHolidayRules);
        expect(getAustraliaHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getAustraliaHolidayRules(),
            })?.length,
        ).toBe(7);
    });
});
