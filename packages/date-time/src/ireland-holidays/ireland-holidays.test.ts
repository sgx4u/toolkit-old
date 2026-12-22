import { describe, expect, it } from "vitest";
import { irelandHolidays } from "./ireland-holidays.js";

describe("irelandHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(irelandHolidays(2026)).toHaveLength(10);
        expect(
            irelandHolidays(2026)?.find(
                (holiday) => holiday.name === "Saint Patrick's Day",
            ),
        ).toEqual({ date: "2026-03-17", name: "Saint Patrick's Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(irelandHolidays(2026.5)).toBeUndefined();
        expect(irelandHolidays(Number.NaN)).toBeUndefined();
        expect(irelandHolidays(275_761)).toBeUndefined();
    });
});
