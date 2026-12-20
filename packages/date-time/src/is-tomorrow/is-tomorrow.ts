import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput, readNowInput } from "../utils/date-input.util.js";
import { addGregorianDays } from "../utils/gregorian.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { IsTomorrowArgumentsType } from "./is-tomorrow.type.js";

/**
 * Reports whether a date falls on the calendar day after today.
 *
 * The call takes the date itself or one arguments object; an argument that
 * is an object other than a `Date` is the arguments object. Tomorrow is
 * the next calendar day in `timeZone`, not a 24-hour offset. An instant
 * equal to `now` is today, not tomorrow. `now` defaults to the current
 * time. A value that is not a real date, or an unusable `timeZone`,
 * returns `false`. The inputs are not mutated.
 *
 * @example
 * isTomorrow({ date: "2026-11-27T00:00:00Z", now: "2026-11-26T00:00:00Z", timeZone: "UTC" }) // true
 * isTomorrow({ date: "2026-11-27T20:00:00Z", now: "2026-11-26T20:00:00Z", timeZone: "Asia/Kolkata" }) // true
 * isTomorrow({ date: "2026-11-26T20:00:00Z", now: "2026-11-26T20:00:00Z", timeZone: "Asia/Kolkata" }) // false
 * @see {@link isToday} Reports whether a date falls on today's calendar day.
 * @see {@link isYesterday} Reports whether a date falls on the previous calendar day.
 * @see {@link isWithinNext} Reports whether a date is between now and now plus a duration.
 */
export function isTomorrow(
    input: DateInputType | IsTomorrowArgumentsType,
): boolean {
    const { date, now, timeZone }: IsTomorrowArgumentsType = isArgumentsObject(
        input,
    )
        ? input
        : { date: input };
    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return false;

    const resolved = readDateInput({
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return false;

    const reference = readNowInput({ now, timeZone: zone });
    if (reference === undefined) return false;

    const today = readDateParts({
        epochMilliseconds: reference.getTime(),
        timeZone: zone,
    });
    const target = addGregorianDays({
        year: today.year,
        month: today.month,
        day: today.day,
        dayCount: 1,
    });
    const actual = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    return (
        actual.year === target.year &&
        actual.month === target.month &&
        actual.day === target.day
    );
}
