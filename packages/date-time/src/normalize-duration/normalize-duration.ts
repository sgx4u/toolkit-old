import type { DurationType } from "../types/duration.type.js";
import type { TimeUnitType } from "../types/time.type.js";
import {
    addDurationToInstant,
    durationBetweenInstants,
} from "../utils/arithmetic.util.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import {
    durationFieldNames,
    readDuration,
    type DurationFieldNameType,
} from "../utils/duration.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import { readTimeUnit } from "../utils/unit.util.js";
import type { NormalizeDurationArgumentsType } from "./normalize-duration.type.js";

const carryInto: Readonly<
    Record<
        "milliseconds" | "seconds" | "minutes" | "hours" | "days",
        { unit: DurationFieldNameType; size: number; targetRank: number }
    >
> = {
    milliseconds: { unit: "seconds", size: 1_000, targetRank: 7 },
    seconds: { unit: "minutes", size: 60, targetRank: 6 },
    minutes: { unit: "hours", size: 60, targetRank: 5 },
    hours: { unit: "days", size: 24, targetRank: 4 },
    days: { unit: "weeks", size: 7, targetRank: 3 },
};

const rank: Readonly<Record<TimeUnitType, number>> = {
    year: 0,
    quarter: 1,
    month: 2,
    week: 3,
    day: 4,
    hour: 5,
    minute: 6,
    second: 7,
    millisecond: 8,
};

/**
 * Balances a duration so smaller units do not overflow.
 *
 * The call takes the duration itself or one arguments object. An object
 * that has a `duration` field is the arguments object. Without
 * `relativeTo`, a day is 24 hours and the function does not convert to or
 * from months or years. `90` minutes becomes `1` hour and `30` minutes.
 * Months and years stay as they are, and so do weeks: a `weeks` field is
 * not turned into days, and days carry into weeks only when `largestUnit`
 * is `"week"`. A negative duration keeps its sign. With `relativeTo`, the
 * duration is added to that instant and read back, so months and years
 * balance on the calendar in the zone. A duration, `relativeTo`,
 * `largestUnit`, or `timeZone` that is not usable is `undefined`.
 *
 * @returns A new duration. Zero fields are omitted, or `undefined` when the duration cannot be balanced.
 * @example
 * normalizeDuration({ minutes: 90 }) // { hours: 1, minutes: 30 }
 * normalizeDuration({ duration: { hours: 26 } }) // { days: 1, hours: 2 }
 * @see {@link addDurations} Adds two durations field by field.
 * @see {@link formatDurationCompact} Writes compact unit symbols.
 * @see {@link durationToMilliseconds} Returns the exact length of a duration in milliseconds.
 * @see {@link roundDuration} Rounds a duration to a unit.
 */
export function normalizeDuration(
    input: DurationType | NormalizeDurationArgumentsType,
): DurationType | undefined {
    const {
        duration,
        largestUnit: largestUnitInput = "day",
        relativeTo,
        timeZone,
    }: NormalizeDurationArgumentsType = isArgumentsObject(input) &&
    "duration" in input
        ? input
        : { duration: input };
    const largestUnit = readTimeUnit(largestUnitInput);
    if (largestUnit === undefined) return undefined;

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    if (relativeTo !== undefined) {
        const start = readDateInput({
            value: relativeTo,
            timeZone: zone,
        });
        if (start === undefined) return undefined;

        const end = addDurationToInstant({
            epochMilliseconds: start.getTime(),
            duration: checked,
            timeZone: zone,
            disambiguation: "compatible",
            overflow: "constrain",
        });
        if (end === undefined) return undefined;

        return durationBetweenInstants({
            laterEpoch: end,
            earlierEpoch: start.getTime(),
            timeZone: zone,
            largestUnit,
            smallestUnit: "millisecond",
        });
    }

    const balanced = Object.fromEntries(
        durationFieldNames.map((fieldName) => [
            fieldName,
            checked[fieldName] ?? 0,
        ]),
    ) as Record<DurationFieldNameType, number>;

    const largestRank = rank[largestUnit];
    const steps = [
        "milliseconds",
        "seconds",
        "minutes",
        "hours",
        "days",
    ] as const;
    for (const fieldName of steps) {
        const carry = carryInto[fieldName];
        if (
            carry.targetRank < largestRank ||
            (fieldName === "days" && largestUnit !== "week")
        ) {
            continue;
        }

        const value = balanced[fieldName];
        const whole = Math.trunc(value / carry.size);
        balanced[fieldName] = value - whole * carry.size;
        balanced[carry.unit] += whole;
    }

    const result: DurationType = {};
    for (const fieldName of durationFieldNames) {
        const value = balanced[fieldName];
        if (value !== 0) {
            result[fieldName] = value;
        }
    }

    return result;
}
