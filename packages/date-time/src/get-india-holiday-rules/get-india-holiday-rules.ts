import { indiaHolidayRules } from "../data/india-holiday-rules.data.js";
import type { HolidayRuleType } from "../types/holiday.type.js";

/**
 * Returns the rules for the national holidays of India that `indiaHolidays` lists.
 *
 * Each rule gives one holiday for any year; none moves a holiday off a
 * weekend, and a festival is listed only in the years its table covers.
 * Pass the list as `rules` to `getHoliday` or `getHolidaysInYear`, alone or spread into a longer list
 * with rules of your own. Every call returns the same read-only list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getIndiaHolidayRules() })?.length; // 9
 * @see {@link indiaHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getHolidaysInYear} Expands holiday rules for one year.
 * @see {@link getHoliday} Returns the holiday that falls on a date.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for United States federal holidays.
 * @see {@link getUnitedKingdomHolidayRules} Returns the rules for England and Wales bank holidays.
 */
export function getIndiaHolidayRules(): readonly HolidayRuleType[] {
    return indiaHolidayRules;
}
