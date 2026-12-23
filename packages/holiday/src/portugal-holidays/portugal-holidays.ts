import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { portugalHolidayRules } from "../data/portugal-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Mandatory public holidays of Portugal for one year, as `{ date, name }`.
 *
 * `date` is the holiday as `YYYY-MM-DD`. A weekend holiday stays on its date.
 * Corpus Christi, Republic Day, All Saints' Day, and Restoration of
 * Independence were not holidays from 2013 through 2015. The list is right
 * from 2009. Carnival Tuesday and municipal holidays are left out.
 * A year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * portugalHolidays(2026)?.length; // 13
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getPortugalHolidayRules} Returns the rules for the holidays that `portugalHolidays` lists.
 */
export function portugalHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: portugalHolidayRules });
}
