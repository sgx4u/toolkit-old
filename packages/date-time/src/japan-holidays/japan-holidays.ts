import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { japanHolidayRules } from "../data/japan-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National holidays of Japan for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A holiday on a Sunday stays
 * there, and the next day that is not a holiday is listed as `Substitute
 * Holiday`. A day between two holidays is listed as `Citizen's Holiday`. The
 * list equals the one of the Cabinet Office for every year from 1955 to 2027.
 * For 2028 to 2099 the two equinox days come from the usual approximation,
 * and after 2099 they are missing. Each holiday is listed with the year of
 * its own date. A year that is not an integer from -271821 to 275760, the
 * `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * japanHolidays(2026)?.length; // 18
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getJapanHolidayRules} Returns the rules for the holidays that `japanHolidays` lists.
 */
export function japanHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: japanHolidayRules });
}
