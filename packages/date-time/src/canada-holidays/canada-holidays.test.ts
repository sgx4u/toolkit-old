import { describe, expect, it } from "vitest";
import { canadaHolidays } from "./canada-holidays.js";

describe("canadaHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(canadaHolidays(2026)).toHaveLength(10);
        expect(
            canadaHolidays(2026)?.find(
                (holiday) => holiday.name === "Canada Day",
            ),
        ).toEqual({ date: "2026-07-01", name: "Canada Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(canadaHolidays(2026.5)).toBeUndefined();
        expect(canadaHolidays(Number.NaN)).toBeUndefined();
        expect(canadaHolidays(275_761)).toBeUndefined();
    });
});
