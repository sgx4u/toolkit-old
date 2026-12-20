import { describe, expect, it } from "vitest";
import { unitedKingdomHolidays } from "./united-kingdom-holidays.js";

describe("unitedKingdomHolidays", () => {
    it("returns a named Christmas date", () => {
        expect(
            unitedKingdomHolidays(2026)?.find(
                (holiday) => holiday.name === "Christmas Day",
            ),
        ).toEqual({ date: "2026-12-25", name: "Christmas Day" });
    });

    it("returns undefined when the year is not an integer", () => {
        expect(unitedKingdomHolidays(Number.NaN)).toBeUndefined();
        expect(unitedKingdomHolidays(2026.5)).toBeUndefined();
    });

    it("moves the Spring and Early May holidays in the years they moved", () => {
        const names = (year: number): Record<string, string> =>
            Object.fromEntries(
                (unitedKingdomHolidays(year) ?? []).map((holiday) => [
                    holiday.date as string,
                    holiday.name as string,
                ]),
            );

        expect(names(2012)).toMatchObject({
            "2012-06-04": "Spring bank holiday",
            "2012-06-05": "Diamond Jubilee bank holiday",
        });
        expect(names(2020)).toMatchObject({
            "2020-05-08": "Early May bank holiday",
        });
        expect(names(2022)).toMatchObject({
            "2022-06-02": "Spring bank holiday",
            "2022-06-03": "Platinum Jubilee bank holiday",
            "2022-09-19": "State Funeral of Queen Elizabeth II",
        });
        expect(names(2023)).toMatchObject({
            "2023-05-01": "Early May bank holiday",
            "2023-05-08": "Coronation bank holiday",
            "2023-05-29": "Spring bank holiday",
        });
    });

    it("has no Early May bank holiday before 1978", () => {
        const names = (year: number): string[] =>
            (unitedKingdomHolidays(year) ?? []).map(
                (holiday) => holiday.name ?? "",
            );

        expect(names(1977)).not.toContain("Early May bank holiday");
        expect(
            unitedKingdomHolidays(1978)?.find(
                (holiday) => holiday.name === "Early May bank holiday",
            )?.date,
        ).toBe("1978-05-01");
    });

    it("keeps each holiday's own name when Christmas falls on a weekend", () => {
        const names = (year: number): Record<string, string> =>
            Object.fromEntries(
                (unitedKingdomHolidays(year) ?? []).map((holiday) => [
                    holiday.date as string,
                    holiday.name as string,
                ]),
            );

        expect(names(2022)).toMatchObject({
            "2022-12-26": "Boxing Day",
            "2022-12-27": "Christmas Day",
        });
        expect(names(2021)).toMatchObject({
            "2021-12-27": "Christmas Day",
            "2021-12-28": "Boxing Day",
        });
    });

    it("lists no New Year's Day, spring, or summer holiday in 1970", () => {
        expect(
            (unitedKingdomHolidays(1970) ?? []).map(
                (holiday) => holiday.name ?? "",
            ),
        ).toEqual([
            "Good Friday",
            "Easter Monday",
            "Christmas Day",
            "Boxing Day",
        ]);
    });

    it("adds the spring and summer holidays in 1971 and New Year's Day in 1974", () => {
        const names = (year: number): string[] =>
            (unitedKingdomHolidays(year) ?? []).map(
                (holiday) => holiday.name ?? "",
            );

        expect(names(1971)).toContain("Spring bank holiday");
        expect(names(1971)).toContain("Summer bank holiday");
        expect(names(1973)).not.toContain("New Year's Day");
        expect(names(1974)).toContain("New Year's Day");
    });
});
