import { describe, expect, it } from "vitest";
import { belgiumHolidayRules } from "../data/belgium-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getBelgiumHolidayRules } from "./get-belgium-holiday-rules.js";

describe("getBelgiumHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getBelgiumHolidayRules()).toBe(belgiumHolidayRules);
        expect(getBelgiumHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getBelgiumHolidayRules(),
            })?.length,
        ).toBe(10);
    });
});
