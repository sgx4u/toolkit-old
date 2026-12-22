import { describe, expect, it } from "vitest";
import { australiaHolidays } from "./australia-holidays.js";

describe("australiaHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(australiaHolidays(2026)).toHaveLength(7);
        expect(
            australiaHolidays(2026)?.find(
                (holiday) => holiday.name === "Christmas Day",
            ),
        ).toEqual({ date: "2026-12-25", name: "Christmas Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(australiaHolidays(2026.5)).toBeUndefined();
        expect(australiaHolidays(Number.NaN)).toBeUndefined();
        expect(australiaHolidays(275_761)).toBeUndefined();
    });
});
