import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { spainHolidayRules } from "../data/spain-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National public holidays of Spain for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the ten holidays
 * the national labour calendar gives to every community. Holidays of a single
 * community, and a Monday that only some communities give for a Sunday
 * holiday, are left out. A community may replace Epiphany with a day of its
 * own. A weekend holiday stays on its date. The list is checked for 2024 to
 * 2026. Each holiday is listed with the year of its own date. A year that is
 * not an integer from -271821 to 275760, the `Date` range, returns
 * `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * spainHolidays(2026)?.find((holiday) => holiday.name === "National Day"); // { date: "2026-10-12", name: "National Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getSpainHolidayRules} Returns the rules for the holidays that `spainHolidays` lists.
 */
export function spainHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: spainHolidayRules });
}
