import { describe, expect, it } from "vitest";
import { franceHolidays } from "./france-holidays.js";

describe("franceHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(franceHolidays(2026)).toHaveLength(11);
        expect(
            franceHolidays(2026)?.find(
                (holiday) => holiday.name === "Bastille Day",
            ),
        ).toEqual({ date: "2026-07-14", name: "Bastille Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(franceHolidays(2026.5)).toBeUndefined();
        expect(franceHolidays(Number.NaN)).toBeUndefined();
        expect(franceHolidays(275_761)).toBeUndefined();
    });
});
