import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDuration } from "../utils/duration.util.js";
import { formatClockText } from "../utils/duration-text.util.js";
import type { DurationType } from "../types/duration.type.js";
import type { FormatDurationAsClockArgumentsType } from "./format-duration-as-clock.type.js";

/**
 * Formats a duration as `HH:mm:ss` for a timer.
 *
 * The call takes the duration or millisecond count itself, or one arguments
 * object. An object that has a `duration` field is the arguments object.
 * Hours are padded to two digits. Hours beyond 99 print in full. With
 * `alwaysShowHours: false`, a duration under one hour is `mm:ss`. A
 * negative duration has a leading `-`.
 *
 * Weeks count as 7 days and days as 24 hours. Years and months have no
 * fixed length and no clock text. A fraction of a millisecond is rounded.
 * A duration that is not usable, has years or months, or is longer than
 * 2^53 milliseconds is `undefined`.
 *
 * @returns The clock text, or `undefined` when the duration cannot be written as a clock.
 * @example
 * formatDurationAsClock({ duration: { hours: 1, minutes: 2, seconds: 3 } }) // "01:02:03"
 * formatDurationAsClock(0) // "00:00:00"
 * formatDurationAsClock({
 *     duration: { minutes: 1, seconds: 2, milliseconds: 3 },
 *     alwaysShowHours: false,
 *     showMilliseconds: true,
 * }) // "01:02.003"
 * formatDurationAsClock(-3_661_000) // "-01:01:01"
 * @see {@link formatDurationCompact} Writes compact unit symbols.
 * @see {@link formatDuration} Writes localized unit names.
 */
export function formatDurationAsClock(
    input: DurationType | number | FormatDurationAsClockArgumentsType,
): string | undefined {
    const {
        duration,
        alwaysShowHours: alwaysShowHoursOption,
        showMilliseconds: showMillisecondsOption,
    }: FormatDurationAsClockArgumentsType = readClockArguments(input);
    const alwaysShowHours = alwaysShowHoursOption ?? true;
    const showMilliseconds = showMillisecondsOption ?? false;

    const value =
        typeof duration === "number"
            ? Number.isFinite(duration)
                ? duration
                : undefined
            : readDuration(duration);
    if (value === undefined) return undefined;
    if (
        typeof value === "object" &&
        ((value.years ?? 0) !== 0 || (value.months ?? 0) !== 0)
    ) {
        return undefined;
    }

    return formatClockText({
        duration: value,
        alwaysShowHours,
        showMilliseconds,
    });
}

/** Tells a bare duration or millisecond count from the arguments object. */
function readClockArguments(
    input: DurationType | number | FormatDurationAsClockArgumentsType,
): FormatDurationAsClockArgumentsType {
    if (typeof input === "number") return { duration: input };
    if (isArgumentsObject(input) && "duration" in input) return input;

    return { duration: input };
}
