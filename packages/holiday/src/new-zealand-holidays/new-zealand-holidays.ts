import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { newZealandHolidayRules } from "../data/new-zealand-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * National public holidays of New Zealand for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. Regional anniversary days are
 * left out. The June holiday is `Queen's Birthday` through 2022 and `King's
 * Birthday` from 2023. Waitangi Day and Anzac Day on a weekend are observed on Monday
 * from 2014, as New Year's Day, the day after it, Christmas Day and Boxing
 * Day are in every year. Matariki starts in 2022 and is known through 2052,
 * the last year in the Act. The Queen Elizabeth II Memorial Day of 26
 * September 2022 is included. The list is right from 2014. Each holiday is
 * listed with the year of its own date. A year that is not an integer from
 * -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * newZealandHolidays(2026)?.find((holiday) => holiday.name === "Anzac Day"); // { date: "2026-04-27", name: "Anzac Day" }
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getNewZealandHolidayRules} Returns the rules for the holidays that `newZealandHolidays` lists.
 */
export function newZealandHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: newZealandHolidayRules });
}
