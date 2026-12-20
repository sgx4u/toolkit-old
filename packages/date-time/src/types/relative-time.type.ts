import type { TimeUnitType } from "./time.type.js";

/**
 * A signed relative-time value. Negative means the past.
 */
export type RelativeTimePartsType = {
    value: number;
    unit: TimeUnitType;
};

/**
 * A countdown that never goes negative.
 *
 * After the target instant, every part is `0` and `isComplete` is `true`.
 */
export type CountdownPartsType = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
    totalMilliseconds: number;
    isComplete: boolean;
};
