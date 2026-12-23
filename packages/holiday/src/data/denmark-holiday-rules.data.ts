import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Public holidays of Denmark.
 *
 * The holidays that section 7 of lov nr. 214 of 6 March 2023 names, and
 * Great Prayer Day, which that law ended from 2024: it is the fourth
 * Friday after Easter. A weekend holiday stays on its date. Constitution
 * Day, Christmas Eve, and 1 May are not public holidays. The law does not
 * apply to the Faroe Islands and Greenland, so the list is for Denmark.
 */
export const denmarkHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    { name: "Maundy Thursday", date: { kind: "easter-offset", days: -3 } },
    { name: "Good Friday", date: { kind: "easter-offset", days: -2 } },
    { name: "Easter Sunday", date: { kind: "easter-offset", days: 0 } },
    { name: "Easter Monday", date: { kind: "easter-offset", days: 1 } },
    {
        name: "Great Prayer Day",
        date: { kind: "easter-offset", days: 26 },
        activeUntilYear: 2023,
    },
    { name: "Ascension Day", date: { kind: "easter-offset", days: 39 } },
    { name: "Whit Sunday", date: { kind: "easter-offset", days: 49 } },
    { name: "Whit Monday", date: { kind: "easter-offset", days: 50 } },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
    { name: "Boxing Day", date: { kind: "fixed", month: 12, day: 26 } },
];
