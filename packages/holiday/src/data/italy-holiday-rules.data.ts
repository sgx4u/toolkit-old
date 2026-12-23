import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * National public holidays of Italy.
 *
 * The days follow legge 27 maggio 1949 n. 260 as amended: New Year's
 * Day, Epiphany, Easter Monday, Liberation Day, Labour Day, Republic
 * Day, Assumption, All Saints' Day, Immaculate Conception, Christmas
 * Day, and Saint Stephen's Day. Epiphany is a holiday again from 1985.
 * Republic Day is a holiday again from 2001. Saint Francis of Assisi
 * starts in 2026 (legge 8 ottobre 2025 n. 151). 17 March was a holiday in
 * 2011 only (decreto-legge 22 febbraio 2011 n. 5). A weekend holiday stays
 * on its date. Local patron saints are left out.
 */
export const italyHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Epiphany",
        date: { kind: "fixed", month: 1, day: 6 },
        activeFromYear: 1985,
    },
    {
        name: "Anniversary of the Unification of Italy",
        date: {
            kind: "year-table",
            dates: { 2011: { year: 2011, month: 3, day: 17 } },
        },
    },
    {
        name: "Easter Monday",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "Liberation Day",
        date: { kind: "fixed", month: 4, day: 25 },
    },
    {
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
    },
    {
        name: "Republic Day",
        date: { kind: "fixed", month: 6, day: 2 },
        activeFromYear: 2001,
    },
    {
        name: "Assumption Day",
        date: { kind: "fixed", month: 8, day: 15 },
    },
    {
        name: "Saint Francis of Assisi",
        date: { kind: "fixed", month: 10, day: 4 },
        activeFromYear: 2026,
    },
    {
        name: "All Saints' Day",
        date: { kind: "fixed", month: 11, day: 1 },
    },
    {
        name: "Immaculate Conception",
        date: { kind: "fixed", month: 12, day: 8 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
    {
        name: "Saint Stephen's Day",
        date: { kind: "fixed", month: 12, day: 26 },
    },
];
