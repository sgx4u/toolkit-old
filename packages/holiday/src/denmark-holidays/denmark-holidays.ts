import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { denmarkHolidayRules } from "../data/denmark-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of Denmark for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date.
 * Great Prayer Day, the fourth Friday after Easter, is listed through 2023,
 * the last year it was a holiday. The list is right from 1970. Constitution
 * Day, Christmas Eve, and 1 May are not public holidays. The Faroe Islands
 * and Greenland have their own days. A year that is not an integer from
 * -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * denmarkHolidays(2026)?.length; // 10
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getDenmarkHolidayRules} Returns the rules for the holidays that `denmarkHolidays` lists.
 */
export function denmarkHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: denmarkHolidayRules });
}
