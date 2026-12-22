import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { irelandHolidayRules } from "../data/ireland-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * Public holidays of Ireland for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A weekend holiday stays on its
 * date, and Good Friday is not a public holiday. Saint Brigid's Day starts in
 * 2023 and is known through 2100. The one-off holiday of 18 March 2022 is
 * included. The list is right from 2022. Each holiday is listed with the year
 * of its own date. A year that is not an integer from -271821 to 275760, the
 * `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * irelandHolidays(2026)?.length; // 10
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getIrelandHolidayRules} Returns the rules for the holidays that `irelandHolidays` lists.
 */
export function irelandHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: irelandHolidayRules });
}
