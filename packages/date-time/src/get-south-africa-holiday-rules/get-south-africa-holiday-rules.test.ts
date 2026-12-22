import { describe, expect, it } from "vitest";
import { southAfricaHolidayRules } from "../data/south-africa-holiday-rules.data.js";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { getSouthAfricaHolidayRules } from "./get-south-africa-holiday-rules.js";

describe("getSouthAfricaHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getSouthAfricaHolidayRules()).toBe(southAfricaHolidayRules);
        expect(getSouthAfricaHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getSouthAfricaHolidayRules(),
            })?.length,
        ).toBe(13);
    });
});
