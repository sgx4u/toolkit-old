import { describe, expect, it } from "vitest";
import { italyHolidayRules } from "../data/italy-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getItalyHolidayRules } from "./get-italy-holiday-rules.js";

describe("getItalyHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getItalyHolidayRules()).toBe(italyHolidayRules);
        expect(getItalyHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getItalyHolidayRules(),
            })?.length,
        ).toBe(12);
    });
});
