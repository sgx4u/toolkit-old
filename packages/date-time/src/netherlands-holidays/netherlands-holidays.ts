import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { netherlandsHolidayRules } from "../data/netherlands-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * Official public holidays of the Netherlands for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. King's Day starts in 2014 on 27
 * April, moves to 26 April when that is a Sunday, and is known through 2100.
 * Every other holiday stays on its date. The list has Good Friday and
 * Liberation Day, which are official but not a day off for every employee.
 * The list is right from 2014. Each holiday is listed with the year of its
 * own date. A year that is not an integer from -271821 to 275760, the `Date`
 * range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * netherlandsHolidays(2026)?.length; // 11
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getNetherlandsHolidayRules} Returns the rules for the holidays that `netherlandsHolidays` lists.
 */
export function netherlandsHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: netherlandsHolidayRules });
}
