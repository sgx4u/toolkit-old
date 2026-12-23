import { norwayHolidayRules } from "../data/norway-holiday-rules.data.js";
import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Returns the rules for the holidays that `norwayHolidays` lists.
 *
 * Each rule gives one holiday for any year in which it applies; none moves a
 * holiday off a weekend. Pass the list as `rules` to `getHoliday` or
 * `getHolidaysInYear` of `@sgx4u/date-time-toolkit`, alone or spread into a
 * longer list with rules of your own. Every call returns the same read-only
 * list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getNorwayHolidayRules() })?.length; // 12
 * @see {@link norwayHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for United States federal holidays.
 */
export function getNorwayHolidayRules(): readonly HolidayRuleType[] {
    return norwayHolidayRules;
}
