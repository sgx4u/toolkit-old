import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { canadaHolidayRules } from "../data/canada-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * General holidays of Canada for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the ten general
 * holidays of the Canada Labour Code. Holidays of a single province are left
 * out. Canada Day on a Sunday is observed on Monday, and every other holiday
 * stays on its date. Federally regulated employers give a working day before
 * or after a weekend holiday off instead, and the law does not fix which, so
 * add yours as a rule. The National Day for Truth and Reconciliation starts
 * in 2021. The list is right from 2021, and Victoria Day is known through
 * 2100. Each holiday is listed with the year of its own date. A year that is
 * not an integer from -271821 to 275760, the `Date` range, returns
 * `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * canadaHolidays(2026)?.find((holiday) => holiday.name === "Canada Day"); // { date: "2026-07-01", name: "Canada Day" }
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getCanadaHolidayRules} Returns the rules for the holidays that `canadaHolidays` lists.
 */
export function canadaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: canadaHolidayRules });
}
