import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { unitedStatesHolidayRules } from "../data/united-states-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * United States federal holidays for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A Saturday holiday is the
 * Friday before, and a Sunday holiday is the Monday after. Juneteenth starts
 * in 2021 and Martin Luther King Jr. Day in 1986. The list is right from
 * 1978, when Veterans Day returned to 11 November. A day that an executive
 * order closes federal offices is left out. Each holiday is listed with the
 * year of its own date, so a New Year's Day observed on the previous 31
 * December is in the list of the following year; join neighbouring years for
 * a business calendar. A year that is not an integer from -271821 to 275760,
 * the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * unitedStatesHolidays(2026)?.find((holiday) => holiday.name === "Independence Day"); // { date: "2026-07-03", name: "Independence Day" }
 * @see {@link indiaHolidays} Lists India's national holidays.
 * @see {@link unitedKingdomHolidays} Lists England and Wales bank holidays.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.
 */
export function unitedStatesHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: unitedStatesHolidayRules });
}
