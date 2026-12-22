import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { italyHolidayRules } from "../data/italy-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National public holidays of Italy for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. Local patron saints are left
 * out. A weekend holiday stays on its date. Republic Day on 2 June starts in
 * 2001 and Saint Francis of Assisi in 2026. The list is right from 2001. Each
 * holiday is listed with the year of its own date. A year that is not an
 * integer from -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * italyHolidays(2026)?.find((holiday) => holiday.name === "Saint Francis of Assisi"); // { date: "2026-10-04", name: "Saint Francis of Assisi" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getItalyHolidayRules} Returns the rules for the holidays that `italyHolidays` lists.
 */
export function italyHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: italyHolidayRules });
}
