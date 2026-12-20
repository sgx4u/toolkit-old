import type { DateInputType } from "../types/date-input.type.js";
import { isDateValue } from "./date-value.util.js";
import { parseStrictDateString } from "./date-string.util.js";
import { utcEpochMilliseconds } from "./gregorian.util.js";
import {
    instantFromWallTime,
    maximumEpochMilliseconds,
    readDateParts,
    resolveTimeZone,
} from "./time-zone.util.js";

/** The current instant, read from `Date.now()` on each call. */
export function resolveNow(): Date {
    return new Date(Date.now());
}

/**
 * The reference instant of a function with a `now` option.
 *
 * @returns A new `Date`, or `undefined` when `now` is not a real date or `timeZone` is not usable.
 */
export function readNowInput({
    now,
    timeZone,
}: {
    now: DateInputType | undefined;
    timeZone: string;
}): Date | undefined {
    if (now === undefined) return resolveNow();

    return readDateInput({ value: now, timeZone });
}

/**
 * Whether `value` is a real date.
 *
 * A `Date` from another realm counts when its time value is finite. A
 * string counts when `parseStrictDateString` accepts it, including an
 * offset written without a colon.
 */
export function isRealDate(value: unknown): boolean {
    return (
        readDateInput({
            value,
            timeZone: "UTC",
        }) !== undefined
    );
}

/**
 * A new `Date` for a `DateInputType`, or `undefined` when the value is not a real date.
 *
 * A date-only string is midnight in `timeZone`, and a day that zone skipped
 * whole gives `undefined`. An unusable time zone
 * gives `undefined` for a date-only string.
 */
export function readDateInput({
    value,
    timeZone,
}: {
    value: unknown;
    timeZone?: string | undefined;
}): Date | undefined {
    if (isDateValue(value)) return dateFromInstant(readTimeValue(value));
    if (typeof value === "number") return dateFromInstant(value);
    if (typeof value !== "string") return undefined;

    const parsed = parseStrictDateString(value);
    if (parsed === undefined) return undefined;

    const { offsetMinutes, ...parts } = parsed;
    if (offsetMinutes !== undefined) {
        return dateFromInstant(
            utcEpochMilliseconds({ ...parts, monthIndex: parts.month - 1 }) -
                offsetMinutes * 60_000,
        );
    }

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const instant = instantFromWallTime({
        parts,
        timeZone: zone,
        disambiguation: "compatible",
    });
    if (instant === undefined) return undefined;

    const midnight = dateFromInstant(instant);
    if (midnight === undefined) return undefined;

    // A zone that skipped the whole day has no midnight for it: the instant
    // lands on the following day, so the string names no real date there.
    const landed = readDateParts({
        epochMilliseconds: instant,
        timeZone: zone,
    });
    return landed.day === parts.day ? midnight : undefined;
}

/** Its time value, or `NaN` when `getTime` cannot read it. */
function readTimeValue(date: Date): number {
    try {
        return date.getTime();
    } catch {
        return Number.NaN;
    }
}

/**
 * The `Date` for a computed instant.
 *
 * Every result that arithmetic can push past the range of `Date` goes
 * through here, so a caller never receives an Invalid Date.
 *
 * @returns A new `Date`, or `undefined` when `Date` cannot store the instant.
 */
export function dateFromInstant(epochMilliseconds: number): Date | undefined {
    if (!(Math.abs(epochMilliseconds) <= maximumEpochMilliseconds)) {
        return undefined;
    }

    return new Date(epochMilliseconds);
}
