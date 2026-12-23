import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { norwayHolidayRules } from "../data/norway-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of Norway for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date.
 * The list has 1 May and 17 May, and Easter Sunday and Whit Sunday, but no
 * other Sunday. The list is right from 1996. Two holidays on one day are both
 * listed, such as Constitution Day and Whit Monday on 17 May 2027.
 * A year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * norwayHolidays(2026)?.length; // 12
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getNorwayHolidayRules} Returns the rules for the holidays that `norwayHolidays` lists.
 */
export function norwayHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: norwayHolidayRules });
}
