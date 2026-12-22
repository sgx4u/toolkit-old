import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { franceHolidayRules } from "../data/france-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National public holidays of France for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the eleven holidays
 * of the Code du travail. The extra days of Alsace-Moselle and of the
 * overseas departments are left out. A weekend holiday stays on its date. The
 * list is right from 1982. Each holiday is listed with the year of its own
 * date. A year that is not an integer from -271821 to 275760, the `Date`
 * range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * franceHolidays(2026)?.find((holiday) => holiday.name === "Bastille Day"); // { date: "2026-07-14", name: "Bastille Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getFranceHolidayRules} Returns the rules for the holidays that `franceHolidays` lists.
 */
export function franceHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: franceHolidayRules });
}
