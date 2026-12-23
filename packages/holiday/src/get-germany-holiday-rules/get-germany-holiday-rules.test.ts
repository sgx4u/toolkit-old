import { describe, expect, it } from "vitest";
import { germanyHolidayRules } from "../data/germany-holiday-rules.data.js";
import { getHolidaysInYear } from "@sgx4u/date-time-toolkit";
import { getGermanyHolidayRules } from "./get-germany-holiday-rules.js";

describe("getGermanyHolidayRules", () => {
    it("returns the rule list on every call", () => {
        expect(getGermanyHolidayRules()).toBe(germanyHolidayRules);
        expect(getGermanyHolidayRules().length).toBeGreaterThan(0);
    });

    it("gives rules that expand for a year", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: getGermanyHolidayRules(),
            })?.length,
        ).toBe(9);
    });

    it("gives rules that cannot be written to", () => {
        function rename(): void {
            const [rule] = getGermanyHolidayRules();
            // @ts-expect-error The list is shared, so its rules are read-only.
            rule!.name = "x";
        }
        const own = { ...getGermanyHolidayRules()[0]!, name: "x" };

        expect(rename).toBeTypeOf("function");
        expect(getHolidaysInYear({ year: 2026, rules: [own] })?.[0]?.name).toBe(
            "x",
        );
    });
});
