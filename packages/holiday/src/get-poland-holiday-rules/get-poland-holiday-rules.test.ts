import { describe, expect, it } from "vitest";
import { polandHolidayRules } from "../data/poland-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getPolandHolidayRules } from "./get-poland-holiday-rules.js";

describe("getPolandHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getPolandHolidayRules()).toBe(polandHolidayRules);
        expect(getPolandHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getPolandHolidayRules(),
            })?.length,
        ).toBe(14);
    });
});
