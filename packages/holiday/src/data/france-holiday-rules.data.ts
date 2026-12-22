import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * National public holidays of France.
 *
 * The eleven days are those in article L3133-1 of the Code du travail:
 * New Year's Day, Easter Monday, Labour Day, Victory in Europe Day,
 * Ascension Day, Whit Monday, Bastille Day, Assumption, All Saints'
 * Day, Armistice Day, and Christmas Day. Good Friday and Saint
 * Stephen's Day in Alsace-Moselle, and overseas abolition days, are
 * left out. A weekend holiday stays on its date. service-public.fr
 * lists the same days.
 */
export const franceHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Easter Monday",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
    },
    {
        name: "Victory in Europe Day",
        date: { kind: "fixed", month: 5, day: 8 },
    },
    {
        name: "Ascension Day",
        date: { kind: "easter-offset", days: 39 },
    },
    {
        name: "Whit Monday",
        date: { kind: "easter-offset", days: 50 },
    },
    {
        name: "Bastille Day",
        date: { kind: "fixed", month: 7, day: 14 },
    },
    {
        name: "Assumption Day",
        date: { kind: "fixed", month: 8, day: 15 },
    },
    {
        name: "All Saints' Day",
        date: { kind: "fixed", month: 11, day: 1 },
    },
    {
        name: "Armistice Day",
        date: { kind: "fixed", month: 11, day: 11 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
];
