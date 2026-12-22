import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Public holidays of Poland.
 *
 * The days off work, other than ordinary Sundays, in article 1 of the
 * ustawa z dnia 18 stycznia 1951 r. o dniach wolnych od pracy
 * (consolidated text Dz.U. 2025 poz. 296). Epiphany is a day off again
 * from 2011 (Dz.U. 2010 nr 224 poz. 1459), and Christmas Eve from 2025
 * (Dz.U. 2024 poz. 1965). 12 November 2018 was a holiday for the centenary
 * of independence (Dz.U. 2018 poz. 2117). A weekend holiday stays on its date.
 */
export const polandHolidayRules: readonly HolidayRuleType[] = [
    { name: "New Year's Day", date: { kind: "fixed", month: 1, day: 1 } },
    {
        name: "Epiphany",
        date: { kind: "fixed", month: 1, day: 6 },
        activeFromYear: 2011,
    },
    { name: "Easter Sunday", date: { kind: "easter-offset", days: 0 } },
    { name: "Easter Monday", date: { kind: "easter-offset", days: 1 } },
    { name: "Labour Day", date: { kind: "fixed", month: 5, day: 1 } },
    { name: "Constitution Day", date: { kind: "fixed", month: 5, day: 3 } },
    { name: "Whit Sunday", date: { kind: "easter-offset", days: 49 } },
    { name: "Corpus Christi", date: { kind: "easter-offset", days: 60 } },
    { name: "Assumption Day", date: { kind: "fixed", month: 8, day: 15 } },
    { name: "All Saints' Day", date: { kind: "fixed", month: 11, day: 1 } },
    { name: "Independence Day", date: { kind: "fixed", month: 11, day: 11 } },
    {
        name: "Independence Centenary Holiday",
        date: {
            kind: "year-table",
            dates: { 2018: { year: 2018, month: 11, day: 12 } },
        },
    },
    {
        name: "Christmas Eve",
        date: { kind: "fixed", month: 12, day: 24 },
        activeFromYear: 2025,
    },
    { name: "Christmas Day", date: { kind: "fixed", month: 12, day: 25 } },
    { name: "Boxing Day", date: { kind: "fixed", month: 12, day: 26 } },
];
