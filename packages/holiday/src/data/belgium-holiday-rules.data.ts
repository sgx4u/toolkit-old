import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Public holidays of Belgium.
 *
 * The ten days of the law of 4 January 1974 on public holidays and the
 * royal decree of 18 April 1974, as the Federal Public Service Employment
 * lists them. A holiday on a Sunday or another day off is replaced by a
 * day that each sector or employer chooses, so it stays on its date here.
 * The days of a Community or a sector are left out.
 */
export const belgiumHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    { name: "Easter Monday", date: { kind: "easter-offset", days: 1 } },
    { name: "Labour Day", date: { kind: "fixed", month: 5, day: 1 } },
    { name: "Ascension Day", date: { kind: "easter-offset", days: 39 } },
    { name: "Whit Monday", date: { kind: "easter-offset", days: 50 } },
    { name: "National Day", date: { kind: "fixed", month: 7, day: 21 } },
    { name: "Assumption Day", date: { kind: "fixed", month: 8, day: 15 } },
    { name: "All Saints' Day", date: { kind: "fixed", month: 11, day: 1 } },
    { name: "Armistice Day", date: { kind: "fixed", month: 11, day: 11 } },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
];
