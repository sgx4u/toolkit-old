import type { HolidayRuleType } from "../types/holiday.type.js";

/**
 * Nationwide public holidays of Germany.
 *
 * Nine days are public holidays in every Land: New Year's Day, Good
 * Friday, Easter Monday, Labour Day, Ascension Day, Whit Monday, German
 * Unity Day, Christmas Day, and Saint Stephen's Day. German Unity Day
 * starts in 1990. Reformation Day was a nationwide holiday only in 2017.
 * Land holidays such as Epiphany, Corpus Christi, and All Saints are
 * left out. A weekend holiday stays on its date. The Federal Ministry
 * of the Interior lists the nationwide days.
 */
export const germanyHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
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
        name: "Labour Day",
        date: { kind: "fixed", month: 5, day: 1 },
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
        name: "German Unity Day",
        date: { kind: "fixed", month: 10, day: 3 },
        activeFromYear: 1990,
    },
    {
        name: "Reformation Day",
        date: {
            kind: "year-table",
            dates: { 2017: { year: 2017, month: 10, day: 31 } },
        },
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
