import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { brazilHolidayRules } from "../data/brazil-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * National holidays of Brazil for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. Optional days such as Carnival
 * and holidays of a single state or city are left out. A weekend holiday
 * stays on its date. Black Consciousness Day starts in 2024. The list is
 * right from 2003. Each holiday is listed with the year of its own date. A
 * year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * brazilHolidays(2026)?.find((holiday) => holiday.name === "Black Consciousness Day"); // { date: "2026-11-20", name: "Black Consciousness Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getBrazilHolidayRules} Returns the rules for the holidays that `brazilHolidays` lists.
 */
export function brazilHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: brazilHolidayRules });
}
