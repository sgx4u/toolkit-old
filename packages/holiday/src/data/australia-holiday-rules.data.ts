import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Nationwide public holidays of Australia.
 *
 * The days are those named for every State and Territory under the
 * National Employment Standards: New Year's Day, Australia Day, Good
 * Friday, Easter Monday, Anzac Day, Christmas Day, and Boxing Day. The
 * King's Birthday, Labour Day, and Easter Saturday or Sunday are set by
 * each State and Territory and are left out. Australia Day, New Year's
 * Day, Christmas Day, and Boxing Day move to the next weekday when they
 * fall on a weekend, matching the substitute days every State and
 * Territory declared in 2024, 2025, and 2026. Anzac Day stays on 25
 * April; an extra Monday is a State decision. The Fair Work Ombudsman
 * publishes the yearly lists.
 */
export const australiaHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
        observed: "next-weekday",
    },
    {
        name: "Australia Day",
        date: { kind: "fixed", month: 1, day: 26 },
        observed: "next-weekday",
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
        name: "National Day of Mourning",
        date: {
            kind: "year-table",
            dates: { 2022: { year: 2022, month: 9, day: 22 } },
        },
    },
];
