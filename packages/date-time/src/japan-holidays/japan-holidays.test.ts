import { describe, expect, it } from "vitest";
import { japanHolidays } from "./japan-holidays.js";

describe("japanHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(japanHolidays(2026)).toHaveLength(18);
        expect(
            japanHolidays(2026)?.find(
                (holiday) => holiday.name === "Citizen's Holiday",
            ),
        ).toEqual({ date: "2026-09-22", name: "Citizen's Holiday" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(japanHolidays(2026.5)).toBeUndefined();
        expect(japanHolidays(Number.NaN)).toBeUndefined();
        expect(japanHolidays(275_761)).toBeUndefined();
    });
});
