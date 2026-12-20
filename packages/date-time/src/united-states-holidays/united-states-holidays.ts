import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { unitedStatesHolidayRules } from "../data/united-states-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * United States federal holidays for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A Saturday holiday is the
 * Friday before, and a Sunday holiday is the Monday after. Juneteenth
 * starts in 2021 and Martin Luther King Jr. Day in 1986. Each holiday is
 * listed with the year of its own date, so a New Year's Day observed on
 * the previous 31 December is in the list of the following year; join
 * neighbouring years for a business calendar. A year that is not an
 * integer from -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * unitedStatesHolidays(2026)?.find((holiday) => holiday.name === "Independence Day"); // { date: "2026-07-03", name: "Independence Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link indiaHolidays} Lists India's national holidays.
 * @see {@link unitedKingdomHolidays} Lists England and Wales bank holidays.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.
 */
export function unitedStatesHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: unitedStatesHolidayRules });
}
