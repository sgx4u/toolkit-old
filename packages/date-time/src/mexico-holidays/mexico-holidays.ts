import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { mexicoHolidayRules } from "../data/mexico-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * Mandatory rest days of Mexico for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the mandatory rest
 * days of the Ley Federal del Trabajo. Election days, which that law also
 * names, are left out, because electoral laws set them by state and year.
 * Constitution Day, Benito Juárez's Birthday and Revolution Day are on
 * Mondays. The presidential transition is on 1 October every six years from
 * 2024, and on 1 December before that; it is known through 2096. A weekend
 * holiday stays on its date. The list is right from 2007. Each holiday is
 * listed with the year of its own date. A year that is not an integer from
 * -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * mexicoHolidays(2026)?.find((holiday) => holiday.name === "Constitution Day"); // { date: "2026-02-02", name: "Constitution Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getMexicoHolidayRules} Returns the rules for the holidays that `mexicoHolidays` lists.
 */
export function mexicoHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: mexicoHolidayRules });
}
