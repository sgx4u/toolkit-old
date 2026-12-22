import { describe, expect, it } from "vitest";
import { mexicoHolidays } from "./mexico-holidays.js";

describe("mexicoHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(mexicoHolidays(2026)).toHaveLength(7);
        expect(
            mexicoHolidays(2026)?.find(
                (holiday) => holiday.name === "Constitution Day",
            ),
        ).toEqual({ date: "2026-02-02", name: "Constitution Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(mexicoHolidays(2026.5)).toBeUndefined();
        expect(mexicoHolidays(Number.NaN)).toBeUndefined();
        expect(mexicoHolidays(275_761)).toBeUndefined();
    });
});
