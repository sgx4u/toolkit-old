import type { TimeUnitType } from "../types/time.type.js";
import { CALENDAR_UNITS, TIME_UNITS } from "../constants/time.constant.js";

/**
 * A boundary unit, including `"decade"`.
 *
 * @returns The unit, or `undefined` when `value` is not a known boundary unit.
 */
export function readBoundaryUnit(
    value: string,
): TimeUnitType | "decade" | undefined {
    if (value === "decade") return "decade";

    return readTimeUnit(value);
}

/** Whether `unit` is measured on the calendar rather than as elapsed time. */
export function isCalendarUnit(
    unit: TimeUnitType,
): unit is "year" | "quarter" | "month" | "week" | "day" {
    return (CALENDAR_UNITS as readonly string[]).includes(unit);
}

/**
 * A time unit.
 *
 * @returns The unit, or `undefined` when `value` is not a known unit.
 */
export function readTimeUnit(value: string): TimeUnitType | undefined {
    if (!isTimeUnit(value)) return undefined;

    return value;
}

/** Whether `value` is a {@link TimeUnitType}. */
export function isTimeUnit(value: string): value is TimeUnitType {
    return (TIME_UNITS as readonly string[]).includes(value);
}

/**
 * A unit that must be one of `allowed`.
 *
 * @returns The unit, or `undefined` when `value` is not in `allowed`.
 */
export function readUnitOf<Unit extends string>({
    value,
    allowed,
}: {
    value: string;
    allowed: readonly Unit[];
}): Unit | undefined {
    if (!(allowed as readonly string[]).includes(value)) {
        return undefined;
    }

    return value as Unit;
}
