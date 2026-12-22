import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/**
 * Saint Brigid's Day from 2023 through 2100: the first Monday in
 * February, or 1 February when that day is a Friday.
 */
const saintBrigidsDay: Readonly<Record<number, CalendarDateType>> = {
    2023: { year: 2023, month: 2, day: 6 },
    2024: { year: 2024, month: 2, day: 5 },
    2025: { year: 2025, month: 2, day: 3 },
    2026: { year: 2026, month: 2, day: 2 },
    2027: { year: 2027, month: 2, day: 1 },
    2028: { year: 2028, month: 2, day: 7 },
    2029: { year: 2029, month: 2, day: 5 },
    2030: { year: 2030, month: 2, day: 1 },
    2031: { year: 2031, month: 2, day: 3 },
    2032: { year: 2032, month: 2, day: 2 },
    2033: { year: 2033, month: 2, day: 7 },
    2034: { year: 2034, month: 2, day: 6 },
    2035: { year: 2035, month: 2, day: 5 },
    2036: { year: 2036, month: 2, day: 1 },
    2037: { year: 2037, month: 2, day: 2 },
    2038: { year: 2038, month: 2, day: 1 },
    2039: { year: 2039, month: 2, day: 7 },
    2040: { year: 2040, month: 2, day: 6 },
    2041: { year: 2041, month: 2, day: 1 },
    2042: { year: 2042, month: 2, day: 3 },
    2043: { year: 2043, month: 2, day: 2 },
    2044: { year: 2044, month: 2, day: 1 },
    2045: { year: 2045, month: 2, day: 6 },
    2046: { year: 2046, month: 2, day: 5 },
    2047: { year: 2047, month: 2, day: 1 },
    2048: { year: 2048, month: 2, day: 3 },
    2049: { year: 2049, month: 2, day: 1 },
    2050: { year: 2050, month: 2, day: 7 },
    2051: { year: 2051, month: 2, day: 6 },
    2052: { year: 2052, month: 2, day: 5 },
    2053: { year: 2053, month: 2, day: 3 },
    2054: { year: 2054, month: 2, day: 2 },
    2055: { year: 2055, month: 2, day: 1 },
    2056: { year: 2056, month: 2, day: 7 },
    2057: { year: 2057, month: 2, day: 5 },
    2058: { year: 2058, month: 2, day: 1 },
    2059: { year: 2059, month: 2, day: 3 },
    2060: { year: 2060, month: 2, day: 2 },
    2061: { year: 2061, month: 2, day: 7 },
    2062: { year: 2062, month: 2, day: 6 },
    2063: { year: 2063, month: 2, day: 5 },
    2064: { year: 2064, month: 2, day: 1 },
    2065: { year: 2065, month: 2, day: 2 },
    2066: { year: 2066, month: 2, day: 1 },
    2067: { year: 2067, month: 2, day: 7 },
    2068: { year: 2068, month: 2, day: 6 },
    2069: { year: 2069, month: 2, day: 1 },
    2070: { year: 2070, month: 2, day: 3 },
    2071: { year: 2071, month: 2, day: 2 },
    2072: { year: 2072, month: 2, day: 1 },
    2073: { year: 2073, month: 2, day: 6 },
    2074: { year: 2074, month: 2, day: 5 },
    2075: { year: 2075, month: 2, day: 1 },
    2076: { year: 2076, month: 2, day: 3 },
    2077: { year: 2077, month: 2, day: 1 },
    2078: { year: 2078, month: 2, day: 7 },
    2079: { year: 2079, month: 2, day: 6 },
    2080: { year: 2080, month: 2, day: 5 },
    2081: { year: 2081, month: 2, day: 3 },
    2082: { year: 2082, month: 2, day: 2 },
    2083: { year: 2083, month: 2, day: 1 },
    2084: { year: 2084, month: 2, day: 7 },
    2085: { year: 2085, month: 2, day: 5 },
    2086: { year: 2086, month: 2, day: 1 },
    2087: { year: 2087, month: 2, day: 3 },
    2088: { year: 2088, month: 2, day: 2 },
    2089: { year: 2089, month: 2, day: 7 },
    2090: { year: 2090, month: 2, day: 6 },
    2091: { year: 2091, month: 2, day: 5 },
    2092: { year: 2092, month: 2, day: 1 },
    2093: { year: 2093, month: 2, day: 2 },
    2094: { year: 2094, month: 2, day: 1 },
    2095: { year: 2095, month: 2, day: 7 },
    2096: { year: 2096, month: 2, day: 6 },
    2097: { year: 2097, month: 2, day: 1 },
    2098: { year: 2098, month: 2, day: 3 },
    2099: { year: 2099, month: 2, day: 2 },
    2100: { year: 2100, month: 2, day: 1 },
};

/**
 * Public holidays of Ireland.
 *
 * The days are those in the Organisation of Working Time Act 1997 and
 * S.I. No. 50/2022: New Year's Day, Saint Brigid's Day, Saint Patrick's
 * Day, Easter Monday, the first Mondays in May, June, and August, the
 * last Monday in October, Christmas Day, and Saint Stephen's Day. Saint
 * Brigid's Day starts in 2023. Good Friday is not a public holiday. A
 * weekend holiday stays on its date. citizensinformation.ie lists the
 * same days.
 */
export const irelandHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Saint Brigid's Day",
        date: { kind: "year-table", dates: saintBrigidsDay },
    },
    {
        name: "Saint Patrick's Day",
        date: { kind: "fixed", month: 3, day: 17 },
    },
    {
        name: "Easter Monday",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "May Day",
        date: { kind: "nth-weekday", month: 5, weekday: 1, occurrence: 1 },
    },
    {
        name: "June Holiday",
        date: { kind: "nth-weekday", month: 6, weekday: 1, occurrence: 1 },
    },
    {
        name: "August Holiday",
        date: { kind: "nth-weekday", month: 8, weekday: 1, occurrence: 1 },
    },
    {
        name: "October Holiday",
        date: { kind: "nth-weekday", month: 10, weekday: 1, occurrence: -1 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
    {
        name: "Saint Stephen's Day",
        date: { kind: "fixed", month: 12, day: 26 },
    },
    {
        name: "Day of Remembrance and Recognition",
        date: {
            kind: "year-table",
            dates: { 2022: { year: 2022, month: 3, day: 18 } },
        },
    },
];
