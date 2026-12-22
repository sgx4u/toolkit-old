import type { ConfiguredHolidayType } from "../types/configured-holiday.type.js";
import { australiaHolidayRules } from "../data/australia-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/holiday.util.js";

/**
 * Nationwide public holidays of Australia for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. The list is the seven holidays
 * every state and territory has. A holiday of a single state or territory,
 * such as the King's Birthday or Labour Day, is left out. New Year's Day,
 * Australia Day, Christmas Day and Boxing Day on a weekend are observed on
 * the next free weekday, and Anzac Day stays on 25 April. The National Day of
 * Mourning of 22 September 2022 is included. The substitute days are those
 * declared for 2024 to 2026; in another year a state can differ. Each holiday
 * is listed with the year of its own date. A year that is not an integer from
 * -271821 to 275760, the `Date` range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * australiaHolidays(2026)?.find((holiday) => holiday.name === "Anzac Day"); // { date: "2026-04-25", name: "Anzac Day" }
 * @see {@link isHoliday} Reports whether a date is in a holiday list.
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getAustraliaHolidayRules} Returns the rules for the holidays that `australiaHolidays` lists.
 */
export function australiaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: australiaHolidayRules });
}
