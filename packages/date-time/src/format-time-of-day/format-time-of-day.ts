import { isArgumentsObject } from "../utils/arguments.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readTimeOfDay } from "../utils/time-of-day.util.js";
import type { TimeOfDayType } from "../types/time.type.js";
import type { FormatTimeOfDayArgumentsType } from "./format-time-of-day.type.js";

/**
 * Formats a time of day in a locale.
 *
 * The call takes the time itself or one arguments object. An object that
 * has a `time` field is the arguments object. Seconds are shown only when
 * `precision` is `"second"` or `"millisecond"`. Midnight on a 12-hour clock
 * is `12:00 AM`. A time whose hour is outside 0 through 23, minute or
 * second outside 0 through 59, or millisecond outside 0 through 999, or
 * any field is not a whole number, is `undefined`. An unknown `precision`,
 * hour cycle, or locale is `undefined`.
 *
 * @returns Locale clock text, or `undefined` when `time` is not usable.
 * @example
 * formatTimeOfDay({
 *     time: { hour: 15, minute: 30, second: 4, millisecond: 7 },
 *     locale: "en-US",
 *     hourCycle: "h23",
 * }) // "15:30"
 * formatTimeOfDay({
 *     time: { hour: 15, minute: 30, second: 4, millisecond: 7 },
 *     locale: "en-US",
 * }) // "3:30 PM"
 * formatTimeOfDay({
 *     time: { hour: 0, minute: 0, second: 0, millisecond: 0 },
 *     locale: "en-US",
 *     hourCycle: "h12",
 * }) // "12:00 AM"
 * formatTimeOfDay({
 *     time: { hour: 23, minute: 59, second: 59, millisecond: 7 },
 *     locale: "en-US",
 *     hourCycle: "h23",
 *     precision: "millisecond",
 * }) // "23:59:59.007"
 * @see {@link parseTimeOfDay} Reads a clock string.
 * @see {@link getTimeOfDay} Reads the time of day from an instant.
 * @see {@link addToTimeOfDay} Adds a duration and wraps past midnight.
 */
export function formatTimeOfDay(
    input: TimeOfDayType | FormatTimeOfDayArgumentsType,
): string | undefined {
    const {
        time,
        locale,
        precision = "minute",
        hourCycle,
    }: FormatTimeOfDayArgumentsType = isArgumentsObject(input) &&
    "time" in input
        ? input
        : { time: input };
    if (
        precision !== "minute" &&
        precision !== "second" &&
        precision !== "millisecond"
    ) {
        return undefined;
    }

    if (hourCycle !== undefined && hourCycle !== "h12" && hourCycle !== "h23") {
        return undefined;
    }

    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    if (readTimeOfDay(time) === undefined) return undefined;

    const instant = new Date(
        Date.UTC(
            2020,
            0,
            1,
            time.hour,
            time.minute,
            time.second,
            time.millisecond,
        ),
    );
    try {
        return new Intl.DateTimeFormat(locale, {
            timeZone: "UTC",
            hour: "numeric",
            minute: "2-digit",
            ...(precision !== "minute" ? { second: "2-digit" as const } : {}),
            ...(precision === "millisecond"
                ? { fractionalSecondDigits: 3 as const }
                : {}),
            ...(hourCycle !== undefined ? { hourCycle } : {}),
        }).format(instant);
    } catch {
        return undefined;
    }
}
