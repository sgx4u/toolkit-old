import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Public holidays of South Africa.
 *
 * The twelve days are those in Schedule 1 of the Public Holidays Act
 * 36 of 1994: New Year's Day, Human Rights Day, Good Friday, Family
 * Day, Freedom Day, Workers' Day, Youth Day, National Women's Day,
 * Heritage Day, Day of Reconciliation, Christmas Day, and Day of
 * Goodwill. When a holiday falls on a Sunday, the following Monday is
 * a public holiday. The Act took effect on 1 January 1995. gov.za
 * publishes the yearly lists. Days the President declared for one year, for
 * an election or another reason, are listed through 2026. They are complete
 * from 2001; one declared from 1995 through 2000 may be missing.
 */
export const southAfricaHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Human Rights Day",
        date: { kind: "fixed", month: 3, day: 21 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Good Friday",
        date: { kind: "easter-offset", days: -2 },
        activeFromYear: 1995,
    },
    {
        name: "Family Day",
        date: { kind: "easter-offset", days: 1 },
        activeFromYear: 1995,
    },
    {
        name: "Freedom Day",
        date: { kind: "fixed", month: 4, day: 27 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Workers' Day",
        date: { kind: "fixed", month: 5, day: 1 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Youth Day",
        date: { kind: "fixed", month: 6, day: 16 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "National Women's Day",
        date: { kind: "fixed", month: 8, day: 9 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Heritage Day",
        date: { kind: "fixed", month: 9, day: 24 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Day of Reconciliation",
        date: { kind: "fixed", month: 12, day: 16 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Christmas Day",
        // On a Sunday it stays: the Monday after is already Day of Goodwill.
        date: { kind: "fixed", month: 12, day: 25 },
        activeFromYear: 1995,
    },
    {
        name: "Day of Goodwill",
        date: { kind: "fixed", month: 12, day: 26 },
        observed: "sunday-to-monday",
        activeFromYear: 1995,
    },
    {
        name: "Election Day",
        date: {
            kind: "year-table",
            dates: {
                1995: { year: 1995, month: 11, day: 1 },
                1999: { year: 1999, month: 6, day: 2 },
                2004: { year: 2004, month: 4, day: 14 },
                2006: { year: 2006, month: 3, day: 1 },
                2009: { year: 2009, month: 4, day: 22 },
                2011: { year: 2011, month: 5, day: 18 },
                2014: { year: 2014, month: 5, day: 7 },
                2016: { year: 2016, month: 8, day: 3 },
                2019: { year: 2019, month: 5, day: 8 },
                2021: { year: 2021, month: 11, day: 1 },
                2024: { year: 2024, month: 5, day: 29 },
                2026: { year: 2026, month: 11, day: 4 },
            },
        },
    },
    {
        name: "Declared Public Holiday",
        date: {
            kind: "year-table",
            dates: {
                1999: { year: 1999, month: 12, day: 31 },
                2008: { year: 2008, month: 5, day: 2 },
                2011: { year: 2011, month: 12, day: 27 },
                2016: { year: 2016, month: 12, day: 27 },
                2022: { year: 2022, month: 12, day: 27 },
                2023: { year: 2023, month: 12, day: 15 },
            },
        },
    },
    {
        name: "Declared Public Holiday",
        date: {
            kind: "year-table",
            dates: { 2000: { year: 2000, month: 1, day: 2 } },
        },
        observed: "sunday-to-monday",
    },
];
