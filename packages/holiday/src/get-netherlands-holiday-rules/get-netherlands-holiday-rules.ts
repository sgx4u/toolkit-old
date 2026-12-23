import { netherlandsHolidayRules } from "../data/netherlands-holiday-rules.data.js";
import type { HolidayRuleType } from "@sgx4u/date-time-toolkit";

/**
 * Returns the rules for the holidays that `netherlandsHolidays` lists.
 *
 * Each rule gives one holiday for any year in which it applies. King's Day is
 * 26 April when 27 April is a Sunday; no other holiday moves off a weekend.
 * Pass the list as `rules` to `getHoliday` or `getHolidaysInYear` of
 * `@sgx4u/date-time-toolkit`, alone or spread into a longer list with rules of
 * your own. Every call returns the same read-only list.
 *
 * @example
 * getHolidaysInYear({ year: 2026, rules: getNetherlandsHolidayRules() })?.length; // 11
 * @see {@link netherlandsHolidays} Lists these holidays for one year as `{ date, name }`.
 * @see {@link getUnitedStatesHolidayRules} Returns the rules for United States federal holidays.
 */
export function getNetherlandsHolidayRules(): readonly HolidayRuleType[] {
    return netherlandsHolidayRules;
}
