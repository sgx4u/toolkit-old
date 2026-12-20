import { describe, expect, it } from "vitest";
import { getHolidaysInYear } from "../get-holidays-in-year/get-holidays-in-year.js";
import { unitedStatesHolidayRules } from "./united-states-holiday-rules.data.js";

describe("unitedStatesHolidayRules", () => {
    it("observes Independence Day 2026 on Friday 3 July", () => {
        const holidays = getHolidaysInYear({
            year: 2026,
            rules: unitedStatesHolidayRules,
        });
        expect(holidays)?.toHaveLength(11);
        expect(holidays!.every((holiday) => holiday.type === "public")).toBe(
            true,
        );
        expect(named(holidays, "Independence Day")).toEqual({
            date: { year: 2026, month: 7, day: 4 },
            observedDate: { year: 2026, month: 7, day: 3 },
        });
        expect(named(holidays, "New Year's Day")?.date).toEqual({
            year: 2026,
            month: 1,
            day: 1,
        });
        expect(
            named(holidays, "Birthday of Martin Luther King, Jr.")?.date,
        ).toEqual({
            year: 2026,
            month: 1,
            day: 19,
        });
        expect(named(holidays, "Washington's Birthday")?.date).toEqual({
            year: 2026,
            month: 2,
            day: 16,
        });
        expect(named(holidays, "Memorial Day")?.date).toEqual({
            year: 2026,
            month: 5,
            day: 25,
        });
        expect(named(holidays, "Labor Day")?.date).toEqual({
            year: 2026,
            month: 9,
            day: 7,
        });
        expect(named(holidays, "Columbus Day")?.date).toEqual({
            year: 2026,
            month: 10,
            day: 12,
        });
        expect(named(holidays, "Veterans Day")?.date).toEqual({
            year: 2026,
            month: 11,
            day: 11,
        });
        expect(named(holidays, "Thanksgiving Day")?.date).toEqual({
            year: 2026,
            month: 11,
            day: 26,
        });
        expect(named(holidays, "Christmas Day")?.observedDate).toEqual({
            year: 2026,
            month: 12,
            day: 25,
        });
    });

    it("observes a Saturday holiday on Friday and a Sunday holiday on Monday", () => {
        expect(
            named(
                getHolidaysInYear({
                    year: 2020,
                    rules: unitedStatesHolidayRules,
                }),
                "Independence Day",
            )?.observedDate,
        ).toEqual({
            year: 2020,
            month: 7,
            day: 3,
        });
        expect(
            named(
                getHolidaysInYear({
                    year: 2021,
                    rules: unitedStatesHolidayRules,
                }),
                "Independence Day",
            )?.observedDate,
        ).toEqual({
            year: 2021,
            month: 7,
            day: 5,
        });
        expect(
            named(
                getHolidaysInYear({
                    year: 2022,
                    rules: unitedStatesHolidayRules,
                }),
                "New Year's Day",
            )?.observedDate,
        ).toEqual({ year: 2021, month: 12, day: 31 });
    });
});

function named(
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
