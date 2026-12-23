import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { southAfricaHolidayRules } from "../data/south-africa-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * Public holidays of South Africa for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A holiday on a Sunday is
 * observed on Monday, and one on a Saturday stays there. Christmas Day stays
 * on a Sunday, because the Monday after it is already the Day of Goodwill.
 * Days the President declared for one year, for an election or another
 * reason, are listed through 2026; a later one is not known in advance. The
 * list is right from 2001. The years from 1995, when the Public Holidays Act
 * took effect, through 2000 are listed too, but a day declared for one of
 * them may be missing. Each holiday is listed with the year of its own date.
 * A year that is not an integer from -271821 to 275760, the `Date` range,
 * returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * southAfricaHolidays(2026)?.length; // 13
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getSouthAfricaHolidayRules} Returns the rules for the holidays that `southAfricaHolidays` lists.
 */
export function southAfricaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({ year, rules: southAfricaHolidayRules });
}
