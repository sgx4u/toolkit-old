import type { TimeOfDayType } from "../types/time.type.js";
import { readTimeRange } from "../utils/business-config.util.js";
import { readTimeOfDay } from "../utils/time-of-day.util.js";
import type { IsTimeOfDayInRangeArgumentsType } from "./is-time-of-day-in-range.type.js";

/**
 * Reports whether a time falls in a daily range.
 *
 * A range whose end is not after its start continues past midnight.
 * `22:00`–`06:00` contains `23:00` and `05:00`. The end is excluded
 * unless `includeEnd` is true. A `time` that is not a time of day is
 * `false`. A `range` or bound that cannot be read is `false`.
 *
 * @example
 * isTimeOfDayInRange({
 *     time: { hour: 23, minute: 0, second: 0, millisecond: 0 },
 *     range: { start: "22:00", end: "06:00" },
 * }) // true
 * isTimeOfDayInRange({
 *     time: { hour: 6, minute: 0, second: 0, millisecond: 0 },
 *     range: { start: "22:00", end: "06:00" },
 * }) // false
 * isTimeOfDayInRange({
 *     time: { hour: 6, minute: 0, second: 0, millisecond: 0 },
 *     range: { start: "22:00", end: "06:00" },
 *     includeEnd: true,
 * }) // true
 * @see {@link getTimeOfDay} Reads the wall-clock time of a date.
 * @see {@link isOpenAt} Reports whether a schedule is open at an instant.
 * @see {@link isWithinBusinessHours} Reports whether an instant is in business hours.
 * @see {@link compareTimesOfDay} Compares two times of day.
 * @see {@link parseTimeOfDay} Parses a time of day.
 */
export function isTimeOfDayInRange(
    isTimeOfDayInRangeArguments: IsTimeOfDayInRangeArgumentsType,
): boolean {
    const {
        time,
        range,
        includeEnd: includeEndOption,
    } = isTimeOfDayInRangeArguments;
    const includeEnd = includeEndOption ?? false;

    const parsed = readTimeRange({ range });
    if (parsed === undefined) return false;

    const value = readTimeOfDay(time);
    if (value === undefined) return false;

    const start = millisecondsSinceMidnight(parsed.start);
    const end = millisecondsSinceMidnight(parsed.end);

    const isAfterStart = value >= start;
    const isBeforeEnd = includeEnd ? value <= end : value < end;

    return end > start
        ? isAfterStart && isBeforeEnd
        : isAfterStart || isBeforeEnd;
}

/** Milliseconds since midnight of a time of day already read from the range. */
function millisecondsSinceMidnight(time: TimeOfDayType): number {
    return (
        ((time.hour * 60 + time.minute) * 60 + time.second) * 1_000 +
        time.millisecond
    );
}
