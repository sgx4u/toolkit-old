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
import type { GetWeekOfYearArgumentsType } from "./get-week-of-year.type.js";

/**
 * Returns a locale-style week number.
 *
 * The call takes the date itself or one arguments object. Week 1 is the
 * first week, starting on `weekStartsOn`, that contains at least
 * `minimumDaysInFirstWeek` days of the year. Monday and `4` match the ISO
 * week. The default start is Monday and the default first week needs one
 * day, so 1 January is always in week 1. The week is read from the
 * wall-clock date in `timeZone`. A date in late December can belong to
 * week 1 of the next year, and a date in early January can belong to the
 * last week of the previous year. A date that is not a real date, a time
 * zone the runtime cannot use, a `weekStartsOn` that is not an ISO
 * weekday, or a `minimumDaysInFirstWeek` outside 1 through 7 gives
 * `undefined`. The input is not mutated.
 *
 * @example
 * getWeekOfYear({ date: "2026-01-01T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 1
 * getWeekOfYear({ date: "2023-01-01T00:00:00Z", timeZone: "UTC" }) // 1
 * getWeekOfYear({ date: "2023-01-01T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 52
 * getWeekOfYear({ date: "2021-01-01T00:00:00Z", timeZone: "UTC", weekStartsOn: 1, minimumDaysInFirstWeek: 4 }) // 53
 * @see {@link getIsoWeek} Returns the ISO week number.
 * @see {@link getWeekOfMonth} Returns the week of the month.
 * @see {@link getWeekYear} Returns the year the locale-style week belongs to.
 * @see {@link getIsoWeekYear} Returns the year the ISO week belongs to.
 * @see {@link isSameUnit} Reports whether two dates fall in the same unit in a time zone.
 */
export function getWeekOfYear(
    input: DateInputType | GetWeekOfYearArgumentsType,
): number | undefined {
    const {
        date,
        timeZone: timeZoneOption,
        weekStartsOn,
        minimumDaysInFirstWeek = 1,
    }: GetWeekOfYearArgumentsType = isArgumentsObject(input)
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
    }).week;
}
