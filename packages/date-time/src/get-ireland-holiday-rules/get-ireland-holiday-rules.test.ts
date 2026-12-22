import { describe, expect, it } from "vitest";
import { irelandHolidayRules } from "../data/ireland-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getIrelandHolidayRules } from "./get-ireland-holiday-rules.js";

describe("getIrelandHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getIrelandHolidayRules()).toBe(irelandHolidayRules);
        expect(getIrelandHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getIrelandHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
