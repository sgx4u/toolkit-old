import { describe, expect, it } from "vitest";
import { netherlandsHolidays } from "./netherlands-holidays.js";

describe("netherlandsHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(netherlandsHolidays(2026)).toHaveLength(11);
        expect(
            netherlandsHolidays(2026)?.find(
                (holiday) => holiday.name === "King's Day",
            ),
        ).toEqual({ date: "2026-04-27", name: "King's Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(netherlandsHolidays(2026.5)).toBeUndefined();
        expect(netherlandsHolidays(Number.NaN)).toBeUndefined();
        expect(netherlandsHolidays(275_761)).toBeUndefined();
    });
});
