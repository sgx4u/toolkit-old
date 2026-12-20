import { describe, expect, it } from "vitest";
import { getHolidaysInYear } from "./get-holidays-in-year.js";

describe("getHolidaysInYear", () => {
    it("expands a fixed rule and sorts by observed date", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: [
                    {
                        name: "Christmas",
                        date: { kind: "fixed", month: 12, day: 25 },
                    },
                ],
            }),
        ).toEqual([
            {
                name: "Christmas",
                type: "public",
                date: { year: 2026, month: 12, day: 25 },
                observedDate: { year: 2026, month: 12, day: 25 },
            },
        ]);
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: [
                    {
                        name: "Christmas",
                        date: { kind: "fixed", month: 12, day: 25 },
                    },
                    {
                        name: "New Year",
                        date: { kind: "fixed", month: 1, day: 1 },
                    },
                ],
            })?.map((holiday) => holiday.name),
        ).toEqual(["New Year", "Christmas"]);
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: [
                    {
                        name: "Good Friday",
                        date: { kind: "easter-offset", days: -2 },
                    },
                ],
            })?.[0]?.date,
        ).toEqual({ year: 2026, month: 4, day: 3 });
    });

    it("returns undefined when the year is not an integer in the Date range", () => {
        expect(
            getHolidaysInYear({
                year: 2026.5,
                rules: [
                    {
                        name: "Christmas",
                        date: { kind: "fixed", month: 12, day: 25 },
                    },
                ],
            }),
        ).toBeUndefined();
        expect(
            getHolidaysInYear({
                year: 275_761,
                rules: [],
            }),
        ).toBeUndefined();
    });

    it("returns an empty list for a year-table rule without that year", () => {
        expect(
            getHolidaysInYear({
                year: 2024,
                rules: [
                    {
                        name: "Diwali",
                        date: {
                            kind: "year-table",
                            dates: {
                                2025: { year: 2025, month: 10, day: 20 },
                            },
                        },
                    },
                ],
            }),
        ).toEqual([]);
    });

    it("skips a rule that is inactive outside its years", () => {
        const rules = [
            {
                name: "Limited",
                date: { kind: "fixed" as const, month: 7, day: 1 },
                activeFromYear: 2020,
                activeUntilYear: 2030,
            },
        ];
        expect(getHolidaysInYear({ year: 2019, rules })).toEqual([]);
        expect(getHolidaysInYear({ year: 2031, rules })).toEqual([]);
        expect(
            getHolidaysInYear({ year: 2025, rules })?.map(
                (holiday) => holiday.name,
            ),
        ).toEqual(["Limited"]);
    });

    it("orders holidays on the same date by name", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: [
                    { name: "Beta", date: { kind: "fixed", month: 7, day: 1 } },
                    {
                        name: "Alpha",
                        date: { kind: "fixed", month: 7, day: 1 },
                    },
                ],
            })?.map((holiday) => holiday.name),
        ).toEqual(["Alpha", "Beta"]);
    });

    it("returns undefined for a rule that cannot be used", () => {
        expect(
            getHolidaysInYear({
                year: 2026,
                rules: [
                    {
                        name: "Broken",
                        date: { kind: "fixed", month: 2, day: 30 },
                    },
                ],
            }),
        ).toBeUndefined();
    });

    it("returns new date objects", () => {
        const holidays = getHolidaysInYear({
            year: 2026,
            rules: [
                {
                    name: "Christmas",
                    date: { kind: "fixed", month: 12, day: 25 },
                },
            ],
        });
        const first = holidays?.[0];

        expect(first?.date).not.toBe(first?.observedDate);
    });
});
