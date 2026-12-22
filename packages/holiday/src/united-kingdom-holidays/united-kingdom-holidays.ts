import type { ConfiguredHolidayType } from "@sgx4u/date-time-toolkit";
import { unitedKingdomHolidayRules } from "../data/united-kingdom-holiday-rules.data.js";
import { configuredHolidaysInYear } from "../utils/configured-holidays.util.js";

/**
 * England and Wales bank holidays for one year, as `{ date, name }`.
 *
 * `date` is the observed day as `YYYY-MM-DD`. A weekend holiday moves to
 * the next free weekday. The spring and summer holidays on the last Mondays
 * of May and August start in 1971, New Year's Day in 1974, and the early May
 * holiday in 1978. The one-off changes are included: the early May holiday
 * moved to VE Day in 1995 and 2020, the Spring bank holiday moved in 1977,
 * 2002, 2012, and 2022, and the extra holidays are the royal weddings of
 * 1973, 1981, and 2011, the Silver Jubilee (1977), the Millennium (1999),
 * the Golden Jubilee (2002), the Diamond Jubilee (2012), the Platinum
 * Jubilee and the State Funeral of Queen Elizabeth II (2022), and the
 * Coronation (2023). When Christmas Day is a Sunday, Boxing Day keeps Monday
 * and Christmas Day is observed on Tuesday. The list is right from 1971. An
 * earlier year leaves out holidays it had, such as Whit Monday and the August
 * holiday. A year that is not an integer from -271821 to 275760, the `Date`
 * range, returns `undefined`.
 *
 * @returns The holidays, or `undefined` when `year` is not an integer in the `Date` range.
 * @example
 * unitedKingdomHolidays(2026)?.find((holiday) => holiday.name === "Christmas Day"); // { date: "2026-12-25", name: "Christmas Day" }
 * @see {@link unitedStatesHolidays} Lists United States federal holidays.
 * @see {@link getUnitedKingdomHolidayRules} Returns the rules for the England and Wales bank holidays that `unitedKingdomHolidays` lists.
 * @see {@link indiaHolidays} National holidays of India for one year, as `{ date, name }`.
 */
export function unitedKingdomHolidays(
    year: number,
): ConfiguredHolidayType[] | undefined {
    return configuredHolidaysInYear({
        year,
        rules: unitedKingdomHolidayRules,
    });
}
