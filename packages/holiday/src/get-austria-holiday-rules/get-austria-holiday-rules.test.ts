import { describe, expect, it } from "vitest";
import { austriaHolidayRules } from "../data/austria-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getAustriaHolidayRules } from "./get-austria-holiday-rules.js";

describe("getAustriaHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getAustriaHolidayRules()).toBe(austriaHolidayRules);
        expect(getAustriaHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getAustriaHolidayRules(),
            })?.length,
        ).toBe(13);
    });
});
