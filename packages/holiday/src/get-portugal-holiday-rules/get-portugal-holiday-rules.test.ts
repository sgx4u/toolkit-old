import { describe, expect, it } from "vitest";
import { portugalHolidayRules } from "../data/portugal-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getPortugalHolidayRules } from "./get-portugal-holiday-rules.js";

describe("getPortugalHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getPortugalHolidayRules()).toBe(portugalHolidayRules);
        expect(getPortugalHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getPortugalHolidayRules(),
            })?.length,
        ).toBe(13);
    });
});
