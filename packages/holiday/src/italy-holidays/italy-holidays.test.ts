import { describe, expect, it } from "vitest";
import { italyHolidays } from "./italy-holidays.js";

describe("italyHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(italyHolidays(2026)).toHaveLength(12);
        expect(
            italyHolidays(2026)?.find(
                (holiday) => holiday.name === "Republic Day",
            ),
        ).toEqual({ date: "2026-06-02", name: "Republic Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(italyHolidays(2026.5)).toBeUndefined();
        expect(italyHolidays(Number.NaN)).toBeUndefined();
        expect(italyHolidays(275_761)).toBeUndefined();
    });
});
