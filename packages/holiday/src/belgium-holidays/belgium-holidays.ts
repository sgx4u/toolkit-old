import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { belgiumHolidayRules } from "../data/belgium-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of Belgium for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date:
 * each employer chooses the replacement day, so add yours as a rule. The list
 * is right from 1975. The days of a Community are left out.
 * A year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * belgiumHolidays(2026)?.length; // 10
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getBelgiumHolidayRules} Returns the rules for the holidays that `belgiumHolidays` lists.
 */
export function belgiumHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: belgiumHolidayRules });
}
