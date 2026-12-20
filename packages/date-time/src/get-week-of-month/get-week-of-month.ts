import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    readDateParts,
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { weekOfMonth } from "../utils/week.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { GetWeekOfMonthArgumentsType } from "./get-week-of-month.type.js";

/**
 * Returns the week of the month, from 1 through 6.
 *
 * The call takes the date itself or one arguments object. The first week
 * is the week that contains day 1, starting on `weekStartsOn`. The default
 * start is Monday. A month can reach week 6 when it starts late in the
 * week and has 31 days. The week is read from the wall-clock date in
 * `timeZone`. A date that is not a real date, a time zone the runtime
 * cannot use, or a `weekStartsOn` that is not an ISO weekday gives
 * `undefined`. The input is not mutated.
 *
 * @example
 * getWeekOfMonth({ date: "2026-11-01T00:00:00Z", timeZone: "UTC" }) // 1
 * getWeekOfMonth({ date: "2026-11-26T00:00:00Z", timeZone: "UTC" }) // 5
 * getWeekOfMonth({ date: "2026-11-26T00:00:00Z", timeZone: "UTC", weekStartsOn: 7 }) // 4
 * getWeekOfMonth({ date: "2026-03-31T00:00:00Z", timeZone: "UTC" }) // 6
 * @see {@link getWeekOfYear} Returns the week of the year.
 * @see {@link getNthWeekdayOfMonth} Returns the nth weekday of a month.
 */
export function getWeekOfMonth(
    input: DateInputType | GetWeekOfMonthArgumentsType,
): number | undefined {
    const {
        date,
        timeZone: timeZoneOption,
        weekStartsOn,
    }: GetWeekOfMonthArgumentsType = isArgumentsObject(input)
        ? input
        : { date: input };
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
    return weekOfMonth({
        year: parts.year,
        month: parts.month,
        day: parts.day,
        weekStartsOn: weekStart,
    });
}
