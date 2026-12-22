import { germanyHolidayRules } from "../data/germany-holiday-rules.data.js";
import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Returns the rules for the holidays that `germanyHolidays` lists.
 *
 * Each rule gives one holiday for any year in which it applies, with its
 * observed day where the country moves a holiday off a weekend. Pass the list
 * as `rules` to `getHoliday` or `getHolidaysInYear` of
 * `@sgx4u/date-time-toolkit`, alone or spread into a longer list with rules of
 * your own. Every call returns the same read-only list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getGermanyHolidayRules() })?.length; // 9
 * @see {@link germanyHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for United States federal holidays.
 */
export function getGermanyHolidayRules(): readonly HolidayRuleType[] {
    return germanyHolidayRules;
}
