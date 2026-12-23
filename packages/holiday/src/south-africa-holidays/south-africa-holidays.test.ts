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

    it("lists the whole of 1995, with the election of 1 November", () => {
        expect(southAfricaHolidays(1995)).toEqual([
            { date: "1995-01-02", name: "New Year's Day" },
            { date: "1995-03-21", name: "Human Rights Day" },
            { date: "1995-04-14", name: "Good Friday" },
            { date: "1995-04-17", name: "Family Day" },
            { date: "1995-04-27", name: "Freedom Day" },
            { date: "1995-05-01", name: "Workers' Day" },
            { date: "1995-06-16", name: "Youth Day" },
            { date: "1995-08-09", name: "National Women's Day" },
            { date: "1995-09-25", name: "Heritage Day" },
            { date: "1995-11-01", name: "Election Day" },
            { date: "1995-12-16", name: "Day of Reconciliation" },
            { date: "1995-12-25", name: "Christmas Day" },
            { date: "1995-12-26", name: "Day of Goodwill" },
        ]);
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
