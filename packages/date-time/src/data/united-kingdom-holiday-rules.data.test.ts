import { describe, expect, it } from "vitest";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { unitedKingdomHolidayRules } from "./united-kingdom-holiday-rules.data.js";

describe("unitedKingdomHolidayRules", () => {
    it("places the 2026 England and Wales bank holidays", () => {
        const holidays = getHolidaysInYear({
            year: 2026,
            rules: unitedKingdomHolidayRules,
        });
        expect(holidays)?.toHaveLength(8);
        expect(holidays!.every((holiday) => holiday.type === "bank")).toBe(
            true,
        );
        expect(holiday(holidays, "New Year's Day")).toEqual({
            date: { year: 2026, month: 1, day: 1 },
            observedDate: { year: 2026, month: 1, day: 1 },
        });
        expect(holiday(holidays, "Good Friday")?.date).toEqual({
            year: 2026,
            month: 4,
            day: 3,
        });
        expect(holiday(holidays, "Easter Monday")?.date).toEqual({
            year: 2026,
            month: 4,
            day: 6,
        });
        expect(holiday(holidays, "Early May bank holiday")?.date).toEqual({
            year: 2026,
            month: 5,
            day: 4,
        });
        expect(holiday(holidays, "Spring bank holiday")?.date).toEqual({
            year: 2026,
            month: 5,
            day: 25,
        });
        expect(holiday(holidays, "Summer bank holiday")?.date).toEqual({
            year: 2026,
            month: 8,
            day: 31,
        });
        expect(holiday(holidays, "Christmas Day")).toEqual({
            date: { year: 2026, month: 12, day: 25 },
            observedDate: { year: 2026, month: 12, day: 25 },
        });
        expect(holiday(holidays, "Boxing Day")).toEqual({
            date: { year: 2026, month: 12, day: 26 },
            observedDate: { year: 2026, month: 12, day: 28 },
        });
    });

    it("moves a Saturday Christmas and a Sunday Boxing Day to Monday and Tuesday", () => {
        const holidays = getHolidaysInYear({
            year: 2021,
            rules: unitedKingdomHolidayRules,
        });
        expect(holiday(holidays, "Christmas Day")?.observedDate).toEqual({
            year: 2021,
            month: 12,
            day: 27,
        });
        expect(holiday(holidays, "Boxing Day")?.observedDate).toEqual({
            year: 2021,
            month: 12,
            day: 28,
        });
        expect(
            holiday(
                getHolidaysInYear({
                    year: 2022,
                    rules: unitedKingdomHolidayRules,
                }),
                "New Year's Day",
            )?.observedDate,
        ).toEqual({ year: 2022, month: 1, day: 3 });
    });
});

function holiday(
    holidays: ReturnType<typeof getHolidaysInYear>,
    name: string,
):
    | {
          date: { year: number; month: number; day: number };
          observedDate: { year: number; month: number; day: number };
      }
    | undefined {
    const match = holidays?.find((item) => item.name === name);
    if (match === undefined) return undefined;
    return { date: match.date, observedDate: match.observedDate };
}
