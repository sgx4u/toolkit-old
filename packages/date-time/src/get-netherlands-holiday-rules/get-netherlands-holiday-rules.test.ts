import { describe, expect, it } from "vitest";
import { netherlandsHolidayRules } from "../data/netherlands-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getNetherlandsHolidayRules } from "./get-netherlands-holiday-rules.js";

describe("getNetherlandsHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getNetherlandsHolidayRules()).toBe(netherlandsHolidayRules);
        expect(getNetherlandsHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getNetherlandsHolidayRules(),
            })?.length,
        ).toBe(11);
    });
});
