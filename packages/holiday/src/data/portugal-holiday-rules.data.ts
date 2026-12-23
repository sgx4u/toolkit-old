import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Mandatory public holidays of Portugal.
 *
 * The days of article 234 of the Código do Trabalho (Lei n.º 7/2009).
 * Lei n.º 23/2012 removed Corpus Christi, 5 October, 1 November, and
 * 1 December from 2013, and Lei n.º 8/2016 restored them in April 2016,
 * before any of them that year. A weekend holiday stays on its date.
 * Carnival Tuesday and municipal holidays are optional or local, and are
 * left out.
 */
export const portugalHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    { name: "Good Friday", date: { kind: "easter-offset", days: -2 } },
    { name: "Easter Sunday", date: { kind: "easter-offset", days: 0 } },
    { name: "Freedom Day", date: { kind: "fixed", month: 4, day: 25 } },
    { name: "Labour Day", date: { kind: "fixed", month: 5, day: 1 } },
    {
        name: "Corpus Christi",
        date: { kind: "easter-offset", days: 60 },
        activeUntilYear: 2012,
    },
    {
        name: "Corpus Christi",
        date: { kind: "easter-offset", days: 60 },
        activeFromYear: 2016,
    },
    { name: "Portugal Day", date: { kind: "fixed", month: 6, day: 10 } },
    { name: "Assumption Day", date: { kind: "fixed", month: 8, day: 15 } },
    {
        name: "Republic Day",
        date: { kind: "fixed", month: 10, day: 5 },
        activeUntilYear: 2012,
    },
    {
        name: "Republic Day",
        date: { kind: "fixed", month: 10, day: 5 },
        activeFromYear: 2016,
    },
    {
        name: "All Saints' Day",
        date: { kind: "fixed", month: 11, day: 1 },
        activeUntilYear: 2012,
    },
    {
        name: "All Saints' Day",
        date: { kind: "fixed", month: 11, day: 1 },
        activeFromYear: 2016,
    },
    {
        name: "Restoration of Independence",
        date: { kind: "fixed", month: 12, day: 1 },
        activeUntilYear: 2012,
    },
    {
        name: "Restoration of Independence",
        date: { kind: "fixed", month: 12, day: 1 },
        activeFromYear: 2016,
    },
    {
        name: "Immaculate Conception",
        date: { kind: "fixed", month: 12, day: 8 },
    },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
];
