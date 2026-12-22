import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput, readNowInput } from "../utils/date-input.util.js";
import { addGregorianDays } from "../utils/gregorian.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { IsYesterdayArgumentsType } from "./is-yesterday.type.js";

/**
 * Reports whether a date falls on the calendar day before today.
 *
 * The call takes the date itself or one arguments object; an argument that
 * is an object other than a `Date` is the arguments object. Yesterday is
 * the previous calendar day in `timeZone`, not a 24-hour offset. 20:00
 * UTC on 26 November is already 27 November in Asia/Kolkata, so noon UTC
 * that day is yesterday there. `now` defaults to the current time. A
 * value that is not a real date, or an unusable `timeZone`, returns
 * `false`. The inputs are not mutated.
 *
 * @example
 * isYesterday({ date: "2026-11-25T00:00:00Z", now: "2026-11-26T00:00:00Z", timeZone: "UTC" }) // true
 * isYesterday({ date: "2026-11-26T12:00:00Z", now: "2026-11-26T20:00:00Z", timeZone: "Asia/Kolkata" }) // true
 * isYesterday({ date: "2026-11-26T20:00:00Z", now: "2026-11-26T20:00:00Z", timeZone: "UTC" }) // false
 * @see {@link isToday} Reports whether a date falls on today's calendar day.
 * @see {@link isTomorrow} Reports whether a date falls on the next calendar day.
 * @see {@link isWithinLast} Reports whether a date is between now minus a duration and now.
 * @see {@link getRelativeDateGroup} Names the group a list puts a date under.
 */
export function isYesterday(
    input: DateInputType | IsYesterdayArgumentsType,
): boolean {
    const { date, now, timeZone }: IsYesterdayArgumentsType = isArgumentsObject(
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
        dayCount: -1,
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
