import type { CountdownPartsType } from "../types/relative-time.type.js";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readDateInput, readNowInput } from "../utils/date-input.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import { readUnitOf } from "../utils/unit.util.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { GetCountdownPartsArgumentsType } from "./get-countdown-parts.type.js";

const unitMilliseconds = {
    day: MILLISECONDS_PER_DAY,
    hour: 3_600_000,
    minute: 60_000,
    second: 1_000,
} as const;

const unitOrder = ["day", "hour", "minute", "second"] as const;

/**
 * Splits the time remaining until a target into countdown fields.
 *
 * The call takes the target itself or one arguments object. Every field
 * is zero and `isComplete` is `true` once the target is not after `now`.
 * The parts are never negative. Days are exact 24-hour stretches of
 * elapsed time. `timeZone` only reads a date-only string. An unknown
 * `largestUnit`, an unusable zone, or a target or `now` that is not
 * usable gives `undefined`.
 *
 * @returns The remaining parts and the total milliseconds, or `undefined` when `target` or `now` is not usable.
 * @example
 * getCountdownParts({
 *     target: "2026-01-01T01:00:00Z",
 *     now: "2026-01-01T00:00:00Z",
 *     largestUnit: "hour",
 * })?.hours; // 1
 * getCountdownParts({
 *     target: "2026-01-02T00:00:00Z",
 *     now: "2026-01-01T00:00:00Z",
 * })?.days; // 1
 * getCountdownParts({
 *     target: "2026-01-01T00:00:00Z",
 *     now: "2026-01-01T01:00:00Z",
 * })?.isComplete; // true
 * getCountdownParts({
 *     target: "2026-01-01T00:00:01.500Z",
 *     now: "2026-01-01T00:00:00Z",
 *     largestUnit: "second",
 * })?.milliseconds; // 500
 * @see {@link getRelativeTimeParts} Returns a signed relative-time value and unit.
 * @see {@link getMillisecondsUntilNextUnit} Returns the milliseconds until the next unit.
 * @see {@link millisecondsToDuration} Splits a millisecond count into duration fields.
 * @see {@link getEstimatedCompletion} Estimates when a job finishes from its average rate.
 */
export function getCountdownParts(
    input: DateInputType | GetCountdownPartsArgumentsType,
): CountdownPartsType | undefined {
    const {
        target,
        now,
        largestUnit = "day",
        timeZone: timeZoneOption,
    }: GetCountdownPartsArgumentsType = isArgumentsObject(input)
        ? input
        : { target: input };
    const largest = readUnitOf({ value: largestUnit, allowed: unitOrder });
    if (largest === undefined) return undefined;

    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    if (timeZone === undefined) return undefined;

    const targetInstant = readDateInput({ value: target, timeZone });
    const reference = readNowInput({ now, timeZone });
    if (targetInstant === undefined || reference === undefined) {
        return undefined;
    }

    const totalMilliseconds = targetInstant.getTime() - reference.getTime();
    if (totalMilliseconds <= 0) {
        return {
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            milliseconds: 0,
            totalMilliseconds: 0,
            isComplete: true,
        };
    }

    let remaining = totalMilliseconds;
    const parts = {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        milliseconds: 0,
    };
    const startIndex = unitOrder.indexOf(largest);
    for (const unit of unitOrder.slice(startIndex)) {
        const size = unitMilliseconds[unit];
        const count = Math.floor(remaining / size);
        parts[`${unit}s` as "days" | "hours" | "minutes" | "seconds"] = count;
        remaining -= count * size;
    }
    parts.milliseconds = remaining;
    return {
        ...parts,
        totalMilliseconds,
        isComplete: false,
    };
}
