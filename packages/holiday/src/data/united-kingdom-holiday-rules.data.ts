import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/** A published date used by a year table. */
function day(
    year: number,
    month: number,
    dayOfMonth: number,
): CalendarDateType {
    return { year, month, day: dayOfMonth };
}

/**
 * Bank holidays for England and Wales.
 *
 * The list is the standing England and Wales bank holidays: New Year's
 * Day, Good Friday, Easter Monday, the early May holiday, the spring
 * holiday, the summer holiday, Christmas Day, and Boxing Day. A weekend
 * holiday moves to the next weekday. When that day is already a holiday,
 * it moves forward again, so a Saturday Christmas and a Sunday Boxing Day
 * are observed on Monday and Tuesday, and a Sunday Christmas is observed
 * on Tuesday because Boxing Day keeps Monday.
 *
 * The spring and summer holidays on the last Mondays of May and August
 * start in 1971, New Year's Day in 1974, and the early May holiday in 1978.
 * The one-off changes from 1971 are included: the early May holiday moved to
 * VE Day in 1995 and 2020, the Spring bank holiday moved in 1977, 2002,
 * 2012, and 2022, and the extra holidays are the royal weddings of 1973,
 * 1981, and 2011, the Silver Jubilee (1977), the Millennium (1999), the
 * Golden Jubilee (2002), the Diamond Jubilee (2012), the Platinum Jubilee
 * and the State Funeral of Queen Elizabeth II (2022), and the Coronation
 * (2023). The London Gazette publishes the proclamations.
 */
export const unitedKingdomHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        type: "bank",
        date: { kind: "fixed", month: 1, day: 1 },
        observed: "next-weekday",
        activeFromYear: 1974,
    },
    {
        name: "Good Friday",
        type: "bank",
        date: { kind: "easter-offset", days: -2 },
    },
    {
        name: "Easter Monday",
        type: "bank",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "Early May bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: 1 },
        activeFromYear: 1978,
        activeUntilYear: 1994,
    },
    {
        name: "Early May bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 1995: day(1995, 5, 8), 2020: day(2020, 5, 8) },
        },
    },
    {
        name: "Early May bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: 1 },
        activeFromYear: 1996,
        activeUntilYear: 2019,
    },
    {
        name: "Early May bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: 1 },
        activeFromYear: 2021,
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: -1 },
        activeFromYear: 1971,
        activeUntilYear: 1976,
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: -1 },
        activeFromYear: 1978,
        activeUntilYear: 2001,
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: -1 },
        activeFromYear: 2003,
        activeUntilYear: 2011,
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: {
                1977: day(1977, 6, 6),
                2002: day(2002, 6, 4),
                2012: day(2012, 6, 4),
                2022: day(2022, 6, 2),
            },
        },
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: -1 },
        activeFromYear: 2013,
        activeUntilYear: 2021,
    },
    {
        name: "Spring bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: -1 },
        activeFromYear: 2023,
    },
    {
        name: "Royal wedding bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: {
                1973: day(1973, 11, 14),
                1981: day(1981, 7, 29),
                2011: day(2011, 4, 29),
            },
        },
    },
    {
        name: "Silver Jubilee bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 1977: day(1977, 6, 7) },
        },
    },
    {
        name: "Golden Jubilee bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 2002: day(2002, 6, 3) },
        },
    },
    {
        name: "Millennium bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 1999: day(1999, 12, 31) },
        },
    },
    {
        name: "Diamond Jubilee bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 2012: day(2012, 6, 5) },
        },
    },
    {
        name: "Platinum Jubilee bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 2022: day(2022, 6, 3) },
        },
    },
    {
        name: "State Funeral of Queen Elizabeth II",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 2022: day(2022, 9, 19) },
        },
    },
    {
        name: "Coronation bank holiday",
        type: "bank",
        date: {
            kind: "year-table",
            dates: { 2023: day(2023, 5, 8) },
        },
    },
    {
        name: "Summer bank holiday",
        type: "bank",
        date: { kind: "nth-weekday", month: 8, weekday: 1, occurrence: -1 },
        activeFromYear: 1971,
    },
    {
        name: "Christmas Day",
        type: "bank",
        date: { kind: "fixed", month: 12, day: 25 },
        observed: "next-weekday",
    },
    {
        name: "Boxing Day",
        type: "bank",
        date: { kind: "fixed", month: 12, day: 26 },
        observed: "next-weekday",
    },
];
