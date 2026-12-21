import { describe, expect, it } from "vitest";
import { japanHolidayRules } from "../data/japan-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getJapanHolidayRules } from "./get-japan-holiday-rules.js";

describe("getJapanHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getJapanHolidayRules()).toBe(japanHolidayRules);
        expect(getJapanHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getJapanHolidayRules(),
            })?.length,
        ).toBe(18);
    });
});
