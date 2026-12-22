import { describe, expect, it } from "vitest";
import { mexicoHolidayRules } from "../data/mexico-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getMexicoHolidayRules } from "./get-mexico-holiday-rules.js";

describe("getMexicoHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getMexicoHolidayRules()).toBe(mexicoHolidayRules);
        expect(getMexicoHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getMexicoHolidayRules(),
            })?.length,
        ).toBe(7);
    });
});
