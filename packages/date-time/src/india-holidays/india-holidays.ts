import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { indiaHolidayRules } from "../data/india-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National holidays of India for one year, as `{ date, name }`.
 *
 * `date` is the observed calendar day as `YYYY-MM-DD`. A year that is not
 * an integer from -271821 to 275760, the `Date` range, returns `undefined`.
 * A lunar holiday missing from that year's table is omitted, and the tables
 * cover 2025 through 2030. Fixed holidays are present every year. The list
 * is a subset of the Central Government holidays: it leaves out the other
 * gazetted holidays, such as Dussehra, Guru Nanak's Birthday, and Buddha
 * Purnima, and the restricted and state holidays, which a caller adds as
 * rules. Pass the result to `holidays` on a business calendar or to
 * `isHoliday`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @decision The festival dates for 2028 through 2030 are expected dates, not published ones, so a caller planning ahead has a list to start from.
 * @example
 * indiaHolidays(2026)?.find((holiday) => holiday.name === "Republic Day"); // { date: "2026-01-26", name: "Republic Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link unitedKingdomHolidays} Lists England and Wales bank holidays.
 * @see {@link getIndiaHolidayRules} Returns the rules for the national holidays of India that `indiaHolidays` lists.
 */
export function indiaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: indiaHolidayRules });
}
