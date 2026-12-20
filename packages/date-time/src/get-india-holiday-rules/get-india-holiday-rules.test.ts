import { describe, expect, it } from "vitest";
import { indiaHolidayRules } from "../data/india-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getIndiaHolidayRules } from "./get-india-holiday-rules.js";

describe("getIndiaHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getIndiaHolidayRules()).toBe(indiaHolidayRules);
        expect(getIndiaHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({ year: 2026, rules: getIndiaHolidayRules() })
                ?.length,
        ).toBe(9);
    });
});
