import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";
import type { CalendarDateType } from "@sgx4u/date-time-toolkit";

/** King's Day from 2014 through 2100: 27 April, or 26 April on a Sunday. */
const kingsDay: Readonly<Record<number, CalendarDateType>> = {
    2014: { year: 2014, month: 4, day: 26 },
    2015: { year: 2015, month: 4, day: 27 },
    2016: { year: 2016, month: 4, day: 27 },
    2017: { year: 2017, month: 4, day: 27 },
    2018: { year: 2018, month: 4, day: 27 },
    2019: { year: 2019, month: 4, day: 27 },
    2020: { year: 2020, month: 4, day: 27 },
    2021: { year: 2021, month: 4, day: 27 },
    2022: { year: 2022, month: 4, day: 27 },
    2023: { year: 2023, month: 4, day: 27 },
    2024: { year: 2024, month: 4, day: 27 },
    2025: { year: 2025, month: 4, day: 26 },
    2026: { year: 2026, month: 4, day: 27 },
    2027: { year: 2027, month: 4, day: 27 },
    2028: { year: 2028, month: 4, day: 27 },
    2029: { year: 2029, month: 4, day: 27 },
    2030: { year: 2030, month: 4, day: 27 },
    2031: { year: 2031, month: 4, day: 26 },
    2032: { year: 2032, month: 4, day: 27 },
    2033: { year: 2033, month: 4, day: 27 },
    2034: { year: 2034, month: 4, day: 27 },
    2035: { year: 2035, month: 4, day: 27 },
    2036: { year: 2036, month: 4, day: 26 },
    2037: { year: 2037, month: 4, day: 27 },
    2038: { year: 2038, month: 4, day: 27 },
    2039: { year: 2039, month: 4, day: 27 },
    2040: { year: 2040, month: 4, day: 27 },
    2041: { year: 2041, month: 4, day: 27 },
    2042: { year: 2042, month: 4, day: 26 },
    2043: { year: 2043, month: 4, day: 27 },
    2044: { year: 2044, month: 4, day: 27 },
    2045: { year: 2045, month: 4, day: 27 },
    2046: { year: 2046, month: 4, day: 27 },
    2047: { year: 2047, month: 4, day: 27 },
    2048: { year: 2048, month: 4, day: 27 },
    2049: { year: 2049, month: 4, day: 27 },
    2050: { year: 2050, month: 4, day: 27 },
    2051: { year: 2051, month: 4, day: 27 },
    2052: { year: 2052, month: 4, day: 27 },
    2053: { year: 2053, month: 4, day: 26 },
    2054: { year: 2054, month: 4, day: 27 },
    2055: { year: 2055, month: 4, day: 27 },
    2056: { year: 2056, month: 4, day: 27 },
    2057: { year: 2057, month: 4, day: 27 },
    2058: { year: 2058, month: 4, day: 27 },
    2059: { year: 2059, month: 4, day: 26 },
    2060: { year: 2060, month: 4, day: 27 },
    2061: { year: 2061, month: 4, day: 27 },
    2062: { year: 2062, month: 4, day: 27 },
    2063: { year: 2063, month: 4, day: 27 },
    2064: { year: 2064, month: 4, day: 26 },
    2065: { year: 2065, month: 4, day: 27 },
    2066: { year: 2066, month: 4, day: 27 },
    2067: { year: 2067, month: 4, day: 27 },
    2068: { year: 2068, month: 4, day: 27 },
    2069: { year: 2069, month: 4, day: 27 },
    2070: { year: 2070, month: 4, day: 26 },
    2071: { year: 2071, month: 4, day: 27 },
    2072: { year: 2072, month: 4, day: 27 },
    2073: { year: 2073, month: 4, day: 27 },
    2074: { year: 2074, month: 4, day: 27 },
    2075: { year: 2075, month: 4, day: 27 },
    2076: { year: 2076, month: 4, day: 27 },
    2077: { year: 2077, month: 4, day: 27 },
    2078: { year: 2078, month: 4, day: 27 },
    2079: { year: 2079, month: 4, day: 27 },
    2080: { year: 2080, month: 4, day: 27 },
    2081: { year: 2081, month: 4, day: 26 },
    2082: { year: 2082, month: 4, day: 27 },
    2083: { year: 2083, month: 4, day: 27 },
    2084: { year: 2084, month: 4, day: 27 },
    2085: { year: 2085, month: 4, day: 27 },
    2086: { year: 2086, month: 4, day: 27 },
    2087: { year: 2087, month: 4, day: 26 },
    2088: { year: 2088, month: 4, day: 27 },
    2089: { year: 2089, month: 4, day: 27 },
    2090: { year: 2090, month: 4, day: 27 },
    2091: { year: 2091, month: 4, day: 27 },
    2092: { year: 2092, month: 4, day: 26 },
    2093: { year: 2093, month: 4, day: 27 },
    2094: { year: 2094, month: 4, day: 27 },
    2095: { year: 2095, month: 4, day: 27 },
    2096: { year: 2096, month: 4, day: 27 },
    2097: { year: 2097, month: 4, day: 27 },
    2098: { year: 2098, month: 4, day: 26 },
    2099: { year: 2099, month: 4, day: 27 },
    2100: { year: 2100, month: 4, day: 27 },
};

/**
 * Official public holidays of the Netherlands.
 *
 * The days listed by the Government of the Netherlands are New Year's
 * Day, Good Friday, Easter Sunday, Easter Monday, King's Day, Liberation
 * Day, Ascension Day, Whit Sunday, Whit Monday, Christmas Day, and
 * Boxing Day. King's Day is 27 April from 2014, or 26 April when 27
 * April is a Sunday. Before 2014 the list uses Queen's Day on 30 April.
 * A weekend holiday stays on its date, apart from that Sunday rule.
 */
export const netherlandsHolidayRules: readonly HolidayRuleType[] = [
    {
        name: "New Year's Day",
        date: { kind: "fixed", month: 1, day: 1 },
    },
    {
        name: "Good Friday",
        date: { kind: "easter-offset", days: -2 },
    },
    {
        name: "Easter Sunday",
        date: { kind: "easter-offset", days: 0 },
    },
    {
        name: "Easter Monday",
        date: { kind: "easter-offset", days: 1 },
    },
    {
        name: "Queen's Day",
        date: { kind: "fixed", month: 4, day: 30 },
        activeUntilYear: 2013,
    },
    {
        name: "King's Day",
        date: { kind: "year-table", dates: kingsDay },
    },
    {
        name: "Liberation Day",
        date: { kind: "fixed", month: 5, day: 5 },
    },
    {
        name: "Ascension Day",
        date: { kind: "easter-offset", days: 39 },
    },
    {
        name: "Whit Sunday",
        date: { kind: "easter-offset", days: 49 },
    },
    {
        name: "Whit Monday",
        date: { kind: "easter-offset", days: 50 },
    },
    {
        name: "Christmas Day",
        date: { kind: "fixed", month: 12, day: 25 },
    },
    {
        name: "Boxing Day",
        date: { kind: "fixed", month: 12, day: 26 },
    },
];
