import { describe, expect, it } from "vitest";
import { franceHolidayRules } from "../data/france-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getFranceHolidayRules } from "./get-france-holiday-rules.js";

describe("getFranceHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getFranceHolidayRules()).toBe(franceHolidayRules);
        expect(getFranceHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getFranceHolidayRules(),
            })?.length,
        ).toBe(11);
    });
});
