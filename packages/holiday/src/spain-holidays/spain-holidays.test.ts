import { describe, expect, it } from "vitest";
import { spainHolidays } from "./spain-holidays.js";

describe("spainHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(spainHolidays(2026)).toHaveLength(10);
        expect(
            spainHolidays(2026)?.find(
                (holiday) => holiday.name === "National Day",
            ),
        ).toEqual({ date: "2026-10-12", name: "National Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(spainHolidays(2026.5)).toBeUndefined();
        expect(spainHolidays(Number.NaN)).toBeUndefined();
        expect(spainHolidays(275_761)).toBeUndefined();
    });
});
