import { describe, expect, it } from "vitest";
import { canadaHolidayRules } from "../data/canada-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getCanadaHolidayRules } from "./get-canada-holiday-rules.js";

describe("getCanadaHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getCanadaHolidayRules()).toBe(canadaHolidayRules);
        expect(getCanadaHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getCanadaHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
