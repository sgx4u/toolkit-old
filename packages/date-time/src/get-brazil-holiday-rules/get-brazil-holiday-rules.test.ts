import { describe, expect, it } from "vitest";
import { brazilHolidayRules } from "../data/brazil-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getBrazilHolidayRules } from "./get-brazil-holiday-rules.js";

describe("getBrazilHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getBrazilHolidayRules()).toBe(brazilHolidayRules);
        expect(getBrazilHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getBrazilHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
