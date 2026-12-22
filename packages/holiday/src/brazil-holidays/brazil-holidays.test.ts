import { describe, expect, it } from "vitest";
import { brazilHolidays } from "./brazil-holidays.js";

describe("brazilHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(brazilHolidays(2026)).toHaveLength(10);
        expect(
            brazilHolidays(2026)?.find(
                (holiday) => holiday.name === "Independence Day",
            ),
        ).toEqual({ date: "2026-09-07", name: "Independence Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(brazilHolidays(2026.5)).toBeUndefined();
        expect(brazilHolidays(Number.NaN)).toBeUndefined();
        expect(brazilHolidays(275_761)).toBeUndefined();
    });
});
