import { describe, expect, it } from "vitest";
import { brazilHolidayRules } from "../data/brazil-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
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
