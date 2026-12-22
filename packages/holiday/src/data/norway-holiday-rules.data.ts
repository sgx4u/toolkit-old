import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Public holidays of Norway.
 *
 * The holidays of section 2 of lov 24 februar 1995 nr. 12 om helligdager
 * og helligdagsfred, and 1 and 17 May, which lov 26 april 1947 nr. 1 puts
 * on the same footing as Sundays. A weekend holiday stays on its date.
 * Ordinary Sundays, Christmas Eve, and New Year's Eve are left out.
 * lovdata.no has both laws.
 */
export const norwayHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    { name: "Maundy Thursday", date: { kind: "easter-offset", days: -3 } },
    { name: "Good Friday", date: { kind: "easter-offset", days: -2 } },
    { name: "Easter Sunday", date: { kind: "easter-offset", days: 0 } },
    { name: "Easter Monday", date: { kind: "easter-offset", days: 1 } },
    { name: "Labour Day", date: { kind: "fixed", month: 5, day: 1 } },
    { name: "Constitution Day", date: { kind: "fixed", month: 5, day: 17 } },
    { name: "Ascension Day", date: { kind: "easter-offset", days: 39 } },
    { name: "Whit Sunday", date: { kind: "easter-offset", days: 49 } },
    { name: "Whit Monday", date: { kind: "easter-offset", days: 50 } },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
    { name: "Boxing Day", date: { kind: "fixed", month: 12, day: 26 } },
];
