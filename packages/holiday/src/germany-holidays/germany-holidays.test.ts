import { describe, expect, it } from "vitest";
import { germanyHolidays } from "./germany-holidays.js";

describe("germanyHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(germanyHolidays(2026)).toHaveLength(9);
        expect(
            germanyHolidays(2026)?.find(
                (holiday) => holiday.name === "German Unity Day",
            ),
        ).toEqual({ date: "2026-10-03", name: "German Unity Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(germanyHolidays(2026.5)).toBeUndefined();
        expect(germanyHolidays(Number.NaN)).toBeUndefined();
        expect(germanyHolidays(275_761)).toBeUndefined();
    });
});
