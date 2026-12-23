import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/** Matariki Observance Day from Schedule 1 of the 2022 Act. */
const matariki: Readonly<Record<number, CalendarDateType>> = {
    2022: { year: 2022, month: 6, day: 24 },
    2023: { year: 2023, month: 7, day: 14 },
    2024: { year: 2024, month: 6, day: 28 },
    2025: { year: 2025, month: 6, day: 20 },
    2026: { year: 2026, month: 7, day: 10 },
    2027: { year: 2027, month: 6, day: 25 },
    2028: { year: 2028, month: 7, day: 14 },
    2029: { year: 2029, month: 7, day: 6 },
    2030: { year: 2030, month: 6, day: 21 },
    2031: { year: 2031, month: 7, day: 11 },
    2032: { year: 2032, month: 7, day: 2 },
    2033: { year: 2033, month: 6, day: 24 },
    2034: { year: 2034, month: 7, day: 7 },
    2035: { year: 2035, month: 6, day: 29 },
    2036: { year: 2036, month: 7, day: 18 },
    2037: { year: 2037, month: 7, day: 10 },
    2038: { year: 2038, month: 6, day: 25 },
    2039: { year: 2039, month: 7, day: 15 },
    2040: { year: 2040, month: 7, day: 6 },
    2041: { year: 2041, month: 7, day: 19 },
    2042: { year: 2042, month: 7, day: 11 },
    2043: { year: 2043, month: 7, day: 3 },
    2044: { year: 2044, month: 6, day: 24 },
    2045: { year: 2045, month: 7, day: 7 },
    2046: { year: 2046, month: 6, day: 29 },
    2047: { year: 2047, month: 7, day: 19 },
    2048: { year: 2048, month: 7, day: 3 },
    2049: { year: 2049, month: 6, day: 25 },
    2050: { year: 2050, month: 7, day: 15 },
    2051: { year: 2051, month: 6, day: 30 },
    2052: { year: 2052, month: 6, day: 21 },
};

/**
 * National public holidays of New Zealand.
 *
 * The days are those in the Holidays Act 2003: New Year's Day, the day
 * after New Year's Day, Waitangi Day, Good Friday, Easter Monday, Anzac
 * Day, the Sovereign's Birthday, Matariki, Labour Day, Christmas Day, and
 * Boxing Day. The Sovereign's Birthday is listed as Queen's Birthday through
 * 2022 and King's Birthday from 2023. Regional anniversary days are left out. New Year's Day, the day
 * after, Christmas Day, and Boxing Day move to the next weekday when
 * they fall on a weekend. Waitangi Day and Anzac Day do the same from
 * 2014. Matariki starts in 2022 and uses the table in the Te Kāhui o
 * Matariki Public Holiday Act 2022, which currently runs through 2052.
 * govt.nz publishes the yearly lists.
 */
export const newZealandHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
        observed: "next-weekday",
    },
    {
        name: "Day after New Year's Day",
        date: { kind: "fixed", month: 1, day: 2 },
        observed: "next-weekday",
    },
    {
        name: "Waitangi Day",
        date: { kind: "fixed", month: 2, day: 6 },
        activeUntilYear: 2013,
    },
    {
        name: "Waitangi Day",
        date: { kind: "fixed", month: 2, day: 6 },
        observed: "next-weekday",
        activeFromYear: 2014,
    },
    {
        name: "Good Friday",
        date: { kind: "easter-offset", days: -2 },
    },
    {
        name: "Easter Monday",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "Anzac Day",
        date: { kind: "fixed", month: 4, day: 25 },
        activeUntilYear: 2013,
    },
    {
        name: "Anzac Day",
        date: { kind: "fixed", month: 4, day: 25 },
        observed: "next-weekday",
        activeFromYear: 2014,
    },
    {
        name: "Queen's Birthday",
        date: { kind: "nth-weekday", month: 6, weekday: 1, occurrence: 1 },
        activeUntilYear: 2022,
    },
    {
        name: "King's Birthday",
        date: { kind: "nth-weekday", month: 6, weekday: 1, occurrence: 1 },
        activeFromYear: 2023,
    },
    {
        name: "Matariki",
        date: { kind: "year-table", dates: matariki },
    },
    {
        name: "Labour Day",
        date: { kind: "nth-weekday", month: 10, weekday: 1, occurrence: 4 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
        observed: "next-weekday",
    },
    {
        name: "Boxing Day",
        date: { kind: "fixed", month: 12, day: 26 },
        observed: "next-weekday",
    },
    {
        name: "Queen Elizabeth II Memorial Day",
        date: {
            kind: "year-table",
            dates: { 2022: { year: 2022, month: 9, day: 26 } },
        },
    },
];
