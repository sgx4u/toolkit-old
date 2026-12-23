import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDuration } from "../utils/duration.util.js";
import { readInteger } from "../utils/integer.util.js";
import { formatCompactText } from "../utils/duration-text.util.js";
import type { DurationType } from "../types/duration.type.js";
import type { FormatDurationCompactArgumentsType } from "./format-duration-compact.type.js";

/**
 * Formats a duration with compact unit symbols such as `1h 30m`.
 *
 * The call takes the duration or millisecond count itself, or one arguments
 * object. An object that has a `duration` field is the arguments object.
 * Zero is `0s`. A negative duration keeps the sign on each unit, so
 * `{ hours: -1, minutes: -30 }` is `"-1h -30m"`. Years and months print as
 * `y` and `mo`. A value is written in plain decimal digits, never with an
 * exponent. A duration that is not usable, or a `maximumUnitCount` that is
 * not a whole number of at least 1, is `undefined`.
 *
 * @returns The compact text, or `undefined` when `duration` is not usable.
 * @example
 * formatDurationCompact({ duration: { hours: 1, minutes: 30 } }) // "1h 30m"
 * formatDurationCompact(5_400_000) // "1h 30m"
 * formatDurationCompact({ duration: { days: 1, hours: 2, minutes: 3 } }) // "1d 2h"
 * formatDurationCompact({ duration: { days: 366, hours: 1 }, separator: ", " }) // "366d, 1h"
 * @see {@link formatDuration} Writes localized unit names.
 * @see {@link formatIsoDuration} Writes an ISO 8601 duration.
 * @see {@link formatDurationAsClock} Formats a duration as `HH:mm:ss` for a timer.
 * @see {@link normalizeDuration} Balances a duration so smaller units do not overflow.
 * @see {@link parseDurationText} Parses English duration text.
 */
export function formatDurationCompact(
    input: DurationType | number | FormatDurationCompactArgumentsType,
): string | undefined {
    const {
        duration,
        maximumUnitCount = 2,
        separator = " ",
    }: FormatDurationCompactArgumentsType = readCompactArguments(input);
    const unitCount = readInteger(maximumUnitCount);
    if (unitCount === undefined || unitCount < 1) return undefined;

    const value =
        typeof duration === "number"
            ? Number.isFinite(duration)
                ? duration
                : undefined
            : readDuration(duration);
    if (value === undefined) return undefined;

    return formatCompactText({
        duration: value,
        maximumUnitCount: unitCount,
        separator,
    });
}

/** Tells a bare duration or millisecond count from the arguments object. */
function readCompactArguments(
    input: DurationType | number | FormatDurationCompactArgumentsType,
): FormatDurationCompactArgumentsType {
    if (typeof input === "number") return { duration: input };
    if (isArgumentsObject(input) && "duration" in input) return input;

    return { duration: input };
}
