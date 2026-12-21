import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { germanyHolidayRules } from "../data/germany-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * Nationwide public holidays of Germany for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the nine holidays
 * every Land has, and holidays of a single Land are left out. A weekend
 * holiday stays on its date. German Unity Day starts in 1990, and Reformation
 * Day is listed only for 2017, the one year it was nationwide. The list is
 * right from 1995. Each holiday is listed with the year of its own date. A
 * year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * germanyHolidays(2026)?.find((holiday) => holiday.name === "German Unity Day"); // { date: "2026-10-03", name: "German Unity Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getGermanyHolidayRules} Returns the rules for the holidays that `germanyHolidays` lists.
 */
export function germanyHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: germanyHolidayRules });
}
