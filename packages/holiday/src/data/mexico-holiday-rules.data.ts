import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/** Presidential transition: 1 December through 2018, 1 October from 2024, every six years. */
const presidentialTransition: Readonly<Record<number, CalendarDateType>> = {
    2006: { year: 2006, month: 12, day: 1 },
    2012: { year: 2012, month: 12, day: 1 },
    2018: { year: 2018, month: 12, day: 1 },
    2024: { year: 2024, month: 10, day: 1 },
    2030: { year: 2030, month: 10, day: 1 },
    2036: { year: 2036, month: 10, day: 1 },
    2042: { year: 2042, month: 10, day: 1 },
    2048: { year: 2048, month: 10, day: 1 },
    2054: { year: 2054, month: 10, day: 1 },
    2060: { year: 2060, month: 10, day: 1 },
    2066: { year: 2066, month: 10, day: 1 },
    2072: { year: 2072, month: 10, day: 1 },
    2078: { year: 2078, month: 10, day: 1 },
    2084: { year: 2084, month: 10, day: 1 },
    2090: { year: 2090, month: 10, day: 1 },
    2096: { year: 2096, month: 10, day: 1 },
};

/**
 * Mandatory rest days of Mexico.
 *
 * Article 74 of the Ley Federal del Trabajo names New Year's Day, the
 * first Monday in February, the third Monday in March, Labour Day,
 * Independence Day, the third Monday in November, Christmas Day, and
 * the presidential transition every six years. The Monday rules apply
 * from 2006. The article also names the election days that electoral
 * laws set, which are left out because they differ by state and year. A
 * weekend holiday stays on its date.
 */
export const mexicoHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Constitution Day",
        date: { kind: "nth-weekday", month: 2, weekday: 1, occurrence: 1 },
    },
    {
        name: "Benito Juárez's Birthday",
        date: { kind: "nth-weekday", month: 3, weekday: 1, occurrence: 3 },
    },
    {
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
    },
    {
        name: "Independence Day",
        date: { kind: "fixed", month: 9, day: 16 },
    },
    {
        name: "Presidential Transition",
        date: { kind: "year-table", dates: presidentialTransition },
    },
    {
        name: "Revolution Day",
        date: { kind: "nth-weekday", month: 11, weekday: 1, occurrence: 3 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
];
