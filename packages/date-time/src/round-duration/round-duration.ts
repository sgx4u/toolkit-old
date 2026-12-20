import type { DurationType } from "../types/duration.type.js";
import type { CalendarUnitType, ClockUnitType } from "../types/time.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { millisecondsToDuration } from "../milliseconds-to-duration/milliseconds-to-duration.js";
import type { DateInputType } from "../types/date-input.type.js";
import {
    differenceInInstantUnit,
    elapsedMilliseconds,
    type RoundingModeType,
} from "../utils/arithmetic.util.js";
import { dateFromInstant, readDateInput } from "../utils/date-input.util.js";
import { measureDuration } from "../utils/duration-length.util.js";
import { readDuration } from "../utils/duration.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import { readTimeUnit } from "../utils/unit.util.js";
import type { RoundDurationArgumentsType } from "./round-duration.type.js";

const clockUnitMilliseconds: Readonly<Record<string, number>> = {
    hour: 3_600_000,
    minute: 60_000,
    second: 1_000,
    millisecond: 1,
};

const unitMilliseconds: Readonly<Record<string, number>> = {
    week: 7 * MILLISECONDS_PER_DAY,
    day: MILLISECONDS_PER_DAY,
    ...clockUnitMilliseconds,
};

/**
 * Rounds a duration to a unit.
 *
 * The whole duration is collapsed into `smallestUnit`, so the result has at
 * most one field: 1 hour 20 minutes rounded to minutes is 80 minutes. A
 * result of zero is `{}`. A negative duration keeps its sign.
 *
 * Clock units use fixed lengths. Without `relativeTo`, a day is 24 hours and
 * a week is seven of them. With `relativeTo`, days, weeks, months, quarters,
 * and years are counted on the calendar in `timeZone`, so a day that is 23
 * or 25 hours long is still one day. Rounding to months, quarters, or years
 * needs `relativeTo`. A fraction of a unit is measured against the length
 * of that unit from `relativeTo`. A duration, `relativeTo`, unit, mode, or
 * `timeZone` that is not usable is `undefined`, and so is a calendar unit
 * counted past the range of `Date`.
 *
 * @returns A new duration in whole units of `smallestUnit`, or `undefined` when the duration cannot be rounded.
 * @example
 * roundDuration({ duration: { minutes: 90 }, smallestUnit: "hour" }) // { hours: 2 }
 * roundDuration({ duration: { minutes: 20 }, smallestUnit: "hour", mode: "down" }) // {}
 * roundDuration({ duration: { minutes: 20 }, smallestUnit: "hour", mode: "up" }) // { hours: 1 }
 * roundDuration({ duration: { minutes: -90 }, smallestUnit: "hour" }) // { hours: -2 }
 * roundDuration({
 *     duration: { hours: 11.6 },
 *     smallestUnit: "day",
 *     relativeTo: "2026-03-08",
 *     timeZone: "America/New_York",
 * }) // { days: 1 }
 * @see {@link roundToUnit} Rounds a date to a unit increment.
 * @see {@link durationToMilliseconds} Measures a duration from an instant.
 * @see {@link normalizeDuration} Balances a duration into larger units.
 */
export function roundDuration(
    roundDurationArguments: RoundDurationArgumentsType,
): DurationType | undefined {
    const {
        duration,
        smallestUnit: smallestUnitInput,
        mode = "nearest",
        timeZone,
        relativeTo,
    } = roundDurationArguments;
    const unit = readTimeUnit(smallestUnitInput);
    if (unit === undefined) return undefined;
    if (mode !== "nearest" && mode !== "down" && mode !== "up") {
        return undefined;
    }

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;
    if (unitMilliseconds[unit] === undefined && relativeTo === undefined) {
        return undefined;
    }

    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    if (relativeTo !== undefined && !(unit in clockUnitMilliseconds)) {
        return roundOnCalendar({
            duration: checked,
            unit: unit as CalendarUnitType,
            mode,
            relativeTo,
            timeZone: zone,
        });
    }

    const length = measureDuration({
        duration: checked,
        relativeTo,
        timeZone: zone,
    });
    if (length === undefined) return undefined;

    const size = unitMilliseconds[unit] as number;
    const rounded = roundToSize({ value: length, size, mode });
    const count = rounded / size;
    if (count === 0) return {};

    return millisecondsToDuration({
        milliseconds: rounded,
        largestUnit: unit as "week" | "day" | ClockUnitType,
        smallestUnit:
            unit === "week" || unit === "day"
                ? "millisecond"
                : (unit as ClockUnitType),
    });
}

/** The duration field, and how many of it, each calendar unit is written with. */
const calendarFields = {
    year: ["years", 1],
    quarter: ["months", 3],
    month: ["months", 1],
    week: ["weeks", 1],
    day: ["days", 1],
} as const satisfies Record<
    CalendarUnitType,
    readonly [keyof DurationType, number]
>;

/**
 * Rounds to whole days, weeks, months, quarters, or years counted on the
 * calendar from `relativeTo`, so a day of 23 or 25 hours is one day.
 *
 * @returns The duration, or `undefined` when `relativeTo` is not usable or the duration ends outside the range of `Date`.
 */
function roundOnCalendar({
    duration,
    unit,
    mode,
    relativeTo,
    timeZone,
}: {
    duration: DurationType;
    unit: CalendarUnitType;
    mode: "nearest" | "down" | "up";
    relativeTo: DateInputType;
    timeZone: string;
}): DurationType | undefined {
    const start = readDateInput({ value: relativeTo, timeZone });
    if (start === undefined) return undefined;

    const earlierEpoch = start.getTime();
    const elapsed = elapsedMilliseconds({
        epochMilliseconds: earlierEpoch,
        duration,
        timeZone,
    });
    if (elapsed === undefined) return undefined;

    const laterEpoch = earlierEpoch + elapsed;
    if (dateFromInstant(laterEpoch) === undefined) return undefined;

    const awayFromZero = laterEpoch < earlierEpoch ? "floor" : "ceil";
    const count = differenceInInstantUnit({
        laterEpoch,
        earlierEpoch,
        unit,
        timeZone,
        rounding: { nearest: "round", down: "truncate", up: awayFromZero }[
            mode
        ] as RoundingModeType,
    });
    const [field, size] = calendarFields[unit];

    return count === 0 ? {} : { [field]: count * size };
}

/**
 * @returns The rounded length.
 */
function roundToSize({
    value,
    size,
    mode,
}: {
    value: number;
    size: number;
    mode: "nearest" | "down" | "up";
}): number {
    const sign = value < 0 ? -1 : 1;
    const quotient = Math.abs(value) / size;
    const whole =
        mode === "down"
            ? Math.floor(quotient)
            : mode === "up"
              ? Math.ceil(quotient)
              : Math.round(quotient);

    return sign * whole * size;
}
