import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { indiaHolidayRules } from "../data/india-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * National holidays of India for one year, as `{ date, name }`.
 *
 * `date` is the observed calendar day as `YYYY-MM-DD`. The tables of the lunar
 * festivals cover 2025 through 2030, and any other year returns `undefined`,
 * because its list would miss those festivals. So does a year that is not an
 * integer. `getIndiaHolidayRules` still gives the fixed holidays and Good
 * Friday of another year. The list is a subset of the Central Government holidays: it leaves out the other gazetted
 * holidays, such as Dussehra, Guru Nanak's Birthday, and Buddha Purnima, and
 * the restricted and state holidays, which a caller adds as rules. Pass the
 * result to `holidays` on a business calendar or to `isHoliday` of
 * `@sgx4u/date-time-toolkit`.
 *
 * @returns The holidays, or `undefined` when `year` is not one the festival tables cover.
 * @decision The festival dates for 2028 through 2030 are expected dates, not published ones, so a caller planning ahead has a list to start from.
 * @example
 * indiaHolidays(2026)?.find((holiday) => holiday.name === "Republic Day"); // { date: "2026-01-26", name: "Republic Day" }
 * @example
 * indiaHolidays(2031); // undefined
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link unitedKingdomHolidays} Lists England and Wales bank holidays.
 * @see {@link getIndiaHolidayRules} Returns the rules for the national holidays of India that `indiaHolidays` lists.
 */
export function indiaHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    if (!hasEveryFestivalDate(year)) return undefined;

    return configuredHolidaysInYear({ year, rules: indiaHolidayRules });
}

/** Whether every festival table of the rules has a date for `year`. */
function hasEveryFestivalDate(year: number): boolean {
    return indiaHolidayRules.every(
        ({ date }) =>
            date.kind !== "year-table" || date.dates[year] !== undefined,
    );
}
