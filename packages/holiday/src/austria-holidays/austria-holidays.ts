import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { austriaHolidayRules } from "../data/austria-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of Austria for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date,
 * and Good Friday is not a public holiday. The list is right from 1985. A day
 * that only a state observes is left out. Two holidays on one day are both
 * listed, such as Labour Day and Ascension Day on 1 May 2008.
 * A year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * austriaHolidays(2026)?.length; // 13
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getAustriaHolidayRules} Returns the rules for the holidays that `austriaHolidays` lists.
 */
export function austriaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: austriaHolidayRules });
}
