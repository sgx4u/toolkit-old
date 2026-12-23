import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Nationwide public holidays of Austria.
 *
 * The days are those in section 7(2) of the Arbeitsruhegesetz (Rest
 * Periods Act, BGBl. Nr. 144/1983), in force since 1 July 1984. Good
 * Friday is not a public holiday. A weekend holiday stays on its date.
 * The days that only a Land observes, such as its patron saint's day, are
 * left out. usp.gv.at lists the same days.
 */
export const austriaHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    { name: "Epiphany", date: { kind: "fixed", month: 1, day: 6 } },
    { name: "Easter Monday", date: { kind: "easter-offset", days: 1 } },
    { name: "Labour Day", date: { kind: "fixed", month: 5, day: 1 } },
    { name: "Ascension Day", date: { kind: "easter-offset", days: 39 } },
    { name: "Whit Monday", date: { kind: "easter-offset", days: 50 } },
    { name: "Corpus Christi", date: { kind: "easter-offset", days: 60 } },
    { name: "Assumption Day", date: { kind: "fixed", month: 8, day: 15 } },
    { name: "National Day", date: { kind: "fixed", month: 10, day: 26 } },
    { name: "All Saints' Day", date: { kind: "fixed", month: 11, day: 1 } },
    {
        name: "Immaculate Conception",
        date: { kind: "fixed", month: 12, day: 8 },
    },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
    {
        name: "Saint Stephen's Day",
        date: { kind: "fixed", month: 12, day: 26 },
    },
];
