import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readIntegerInRange } from "../utils/integer.util.js";
import {
    readDateParts,
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { weekOfDate } from "../utils/week.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { GetWeekYearArgumentsType } from "./get-week-year.type.js";

/**
 * Returns the year the locale-style week of `date` belongs to.
 *
 * The call takes the date itself or one arguments object. The year is the
 * one `getWeekOfYear` counts the week in, with the same `weekStartsOn` and
 * `minimumDaysInFirstWeek`. The last days of December can be in week 1 of
 * the next year, and the first days of January can be in the last week of
 * the year before. Monday and `4` match `getIsoWeekYear`. The default
 * start is Monday and the default first week needs one day. The week-year
 * is read from the wall-clock date in `timeZone`. A date that is not a
 * real date, a time zone the runtime cannot use, a `weekStartsOn` that is
 * not an ISO weekday, or a `minimumDaysInFirstWeek` outside 1 through 7
 * gives `undefined`. The input is not mutated.
 *
 * @example
 * getWeekYear({ date: "2026-12-31T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 2026
 * getWeekYear({ date: "2025-12-31T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 2026
 * getWeekYear({ date: "2023-01-01T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 2022
 * @see {@link getWeekOfYear} Returns the locale-style week number.
 * @see {@link getIsoWeekYear} Returns the year the ISO week belongs to.
 */
export function getWeekYear(
    input: DateInputType | GetWeekYearArgumentsType,
): number | undefined {
    const {
        date,
        timeZone: timeZoneOption,
        weekStartsOn,
        minimumDaysInFirstWeek = 1,
    }: GetWeekYearArgumentsType = isArgumentsObject(input)
        ? input
        : { date: input };
    const minimumDays = readIntegerInRange({
        value: minimumDaysInFirstWeek,
        minimum: 1,
        maximum: 7,
    });
    if (minimumDays === undefined) return undefined;

    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    if (timeZone === undefined) return undefined;

    const weekStart = resolveWeekStartsOn({ weekStartsOn });
    if (weekStart === undefined) return undefined;

    const instant = readDateInput({ value: date, timeZone });
    if (instant === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: instant.getTime(),
        timeZone,
    });
    return weekOfDate({
        year: parts.year,
        month: parts.month,
        day: parts.day,
        weekStartsOn: weekStart,
        minimumDaysInFirstWeek: minimumDays,
    }).weekYear;
}
