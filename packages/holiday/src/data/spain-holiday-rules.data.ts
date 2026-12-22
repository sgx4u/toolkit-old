import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * National public holidays of Spain.
 *
 * The days marked as national in the yearly BOE labour calendar are
 * New Year's Day, Epiphany, Good Friday, Labour Day, Assumption,
 * National Day, All Saints' Day, Constitution Day, Immaculate
 * Conception, and Christmas Day. Autonomous-community holidays and
 * Monday substitutes that only some communities declare are left out.
 * A weekend holiday stays on its date.
 */
export const spainHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Epiphany",
        date: { kind: "fixed", month: 1, day: 6 },
    },
    {
        name: "Good Friday",
        date: { kind: "easter-offset", days: -2 },
    },
    {
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
    },
    {
        name: "Assumption Day",
        date: { kind: "fixed", month: 8, day: 15 },
    },
    {
        name: "National Day",
        date: { kind: "fixed", month: 10, day: 12 },
    },
    {
        name: "All Saints' Day",
        date: { kind: "fixed", month: 11, day: 1 },
    },
    {
        name: "Constitution Day",
        date: { kind: "fixed", month: 12, day: 6 },
    },
    {
        name: "Immaculate Conception",
        date: { kind: "fixed", month: 12, day: 8 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
];
