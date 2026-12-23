import { indiaHolidayRules } from "../data/india-holiday-rules.data.js";
import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Returns the rules for the national holidays of India that `indiaHolidays` lists.
 *
 * Each rule gives one holiday for any year; none moves a holiday off a weekend,
 * and a festival is listed only in the years its table covers, 2025 through
 * 2030, so another year has only the fixed holidays and Good Friday, where
 * `indiaHolidays` returns `undefined`. Pass the list as `rules` to
 * `getHoliday` or `getHolidaysInYear` of `@sgx4u/date-time-toolkit`, alone or
 * spread into a longer list with rules of your own. Every call returns the same
 * read-only list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getIndiaHolidayRules() })?.length; // 9
 * @see {@link indiaHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for United States federal holidays.
 * @see {@link getUnitedKingdomHolidayRules} Returns the rules for England and Wales bank holidays.
 */
export function getIndiaHolidayRules(): readonly HolidayRuleType[] {
    return indiaHolidayRules;
}
