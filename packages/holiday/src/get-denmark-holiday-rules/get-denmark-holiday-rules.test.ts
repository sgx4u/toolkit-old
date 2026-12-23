import { describe, expect, it } from "vitest";
import { denmarkHolidayRules } from "../data/denmark-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getDenmarkHolidayRules } from "./get-denmark-holiday-rules.js";

describe("getDenmarkHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getDenmarkHolidayRules()).toBe(denmarkHolidayRules);
        expect(getDenmarkHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getDenmarkHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
