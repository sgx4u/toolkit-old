import { readDateInput } from "../utils/date-input.util.js";
import { readTimeZoneName } from "../utils/time-zone.util.js";
import type { ClampDateArgumentsType } from "./clamp-date.type.js";

/**
 * Limits a date to an inclusive range.
 *
 * A date already inside the range is returned as its own instant. A date
 * before `start` becomes `start`, and a date after `end` becomes `end`.
 * `start` after `end`, a value that is not a real date, or an unusable
 * `timeZone` gives `undefined`. A date-only string is midnight in
 * `timeZone`. The inputs are not mutated, and the result is a new `Date`.
 *
 * @example
 * clampDate({ date: "2024-01-10T00:00:00Z", start: "2024-01-01T00:00:00Z", end: "2024-01-05T00:00:00Z" })?.toISOString() // "2024-01-05T00:00:00.000Z"
 * clampDate({ date: "2024-01-03T00:00:00Z", start: "2024-01-01T00:00:00Z", end: "2024-01-05T00:00:00Z" })?.toISOString() // "2024-01-03T00:00:00.000Z"
 * clampDate({ date: "2023-12-31T00:00:00Z", start: "2024-01-01T00:00:00Z", end: "2024-01-05T00:00:00Z" })?.toISOString() // "2024-01-01T00:00:00.000Z"
 * @see {@link isBetween} Reports whether a date lies between two ends.
 * @see {@link compareDates} Orders two instants.
 * @see {@link isWithinInterval} Tests a half-open interval.
 */
export function clampDate(
    clampDateArguments: ClampDateArgumentsType,
): Date | undefined {
    const { date, start, end, timeZone } = clampDateArguments;
    if (
        timeZone !== undefined &&
        readTimeZoneName({ timeZone }) === undefined
    ) {
        return undefined;
    }

    const instant = readDateInput({ value: date, timeZone });
    const startDate = readDateInput({ value: start, timeZone });
    const endDate = readDateInput({ value: end, timeZone });
    if (
        instant === undefined ||
        startDate === undefined ||
        endDate === undefined
    ) {
        return undefined;
    }

    if (startDate.getTime() > endDate.getTime()) return undefined;
    if (instant.getTime() < startDate.getTime()) return startDate;
    if (instant.getTime() > endDate.getTime()) return endDate;

    return instant;
}
