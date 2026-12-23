import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { polandHolidayRules } from "../data/poland-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of Poland for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date.
 * Epiphany starts in 2011 and Christmas Eve in 2025. The one-off holiday of
 * 12 November 2018 is included. The list is right from 2011. Two holidays on
 * one day are both listed. A year that is not an integer from -271821 to
 * 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * polandHolidays(2026)?.length; // 14
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getPolandHolidayRules} Returns the rules for the holidays that `polandHolidays` lists.
 */
export function polandHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: polandHolidayRules });
}
