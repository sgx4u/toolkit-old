import { describe, expect, it } from "vitest";
import { spainHolidayRules } from "../data/spain-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getSpainHolidayRules } from "./get-spain-holiday-rules.js";

describe("getSpainHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getSpainHolidayRules()).toBe(spainHolidayRules);
        expect(getSpainHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getSpainHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
