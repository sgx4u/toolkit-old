import { describe, expect, it } from "vitest";
import { southAfricaHolidays } from "./south-africa-holidays.js";

describe("southAfricaHolidays", () => {
    it("lists the published 2026 holidays", () => {
        expect(southAfricaHolidays(2026)).toHaveLength(13);
        expect(
            southAfricaHolidays(2026)?.find(
                (holiday) => holiday.name === "National Women's Day",
            ),
        ).toEqual({ date: "2026-08-10", name: "National Women's Day" });
    });

    it("lists the days declared for one year", () => {
        expect(southAfricaHolidays(2024)).toContainEqual({
            date: "2024-05-29",
            name: "Election Day",
        });
        expect(southAfricaHolidays(2000)).toContainEqual({
            date: "2000-01-03",
            name: "Declared Public Holiday",
        });
    });

    it("adds no day for a Sunday Christmas Day", () => {
        const december = (year: number) =>
            southAfricaHolidays(year)
                ?.map((holiday) => holiday.date)
                .filter((date) => String(date).slice(5) >= "12-20");
        // The President declared 27 December in 2022; nobody has for 2033.
        expect(december(2022)).toEqual([
            "2022-12-25",
            "2022-12-26",
            "2022-12-27",
        ]);
        expect(december(2033)).toEqual(["2033-12-25", "2033-12-26"]);
    });

    it("returns undefined when the year is not an integer", () => {
        expect(southAfricaHolidays(2026.5)).toBeUndefined();
        expect(southAfricaHolidays(Number.NaN)).toBeUndefined();
        expect(southAfricaHolidays(275_761)).toBeUndefined();
    });
});
