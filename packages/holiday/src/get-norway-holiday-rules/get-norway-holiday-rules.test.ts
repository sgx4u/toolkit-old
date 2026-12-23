import { describe, expect, it } from "vitest";
import { norwayHolidayRules } from "../data/norway-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getNorwayHolidayRules } from "./get-norway-holiday-rules.js";

describe("getNorwayHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getNorwayHolidayRules()).toBe(norwayHolidayRules);
        expect(getNorwayHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getNorwayHolidayRules(),
            })?.length,
        ).toBe(12);
    });
});
