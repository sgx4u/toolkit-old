import { unitedStatesHolidayRules } from "../data/united-states-holiday-rules.data.js";
import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Returns the rules for the United States federal holidays that `unitedStatesHolidays` lists.
 *
 * Each rule gives one holiday for any year in which it applies, with its
 * observed day where the country moves a holiday off a weekend. Pass the list
 * as `rules` to `getHoliday` or `getHolidaysInYear` of
 * `@sgx4u/date-time-toolkit`, alone or spread into a longer list with rules of
 * your own. Every call returns the same read-only list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getUnitedStatesHolidayRules() })?.length; // 11
 * @see {@link unitedStatesHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getIndiaHolidayRules} Returns the rules for the national holidays of India.
 * @see {@link getUnitedKingdomHolidayRules} Returns the rules for England and Wales bank holidays.
 */
export function getUnitedStatesHolidayRules(): readonly HolidayRuleType[] {
    return unitedStatesHolidayRules;
}
