import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";
import { elapsedMilliseconds } from "./arithmetic.util.js";
import { readDateInput } from "./date-input.util.js";
import { clockMilliseconds } from "./duration.util.js";

/**
 * The length of a duration in milliseconds.
 *
 * Without `relativeTo`, a day is 24 hours and a week is 7 days.
 *
 * @returns The signed length, or `undefined` when `relativeTo` is not usable, the length is too large for a number, or months or years are present without `relativeTo`.
 */
export function measureDuration({
    duration,
    relativeTo,
    timeZone,
}: {
    duration: DurationType;
    relativeTo: DateInputType | undefined;
    timeZone: string;
}): number | undefined {
    let length: number;
    if (relativeTo === undefined) {
        if (duration.years || duration.months) return undefined;

        length =
            ((duration.weeks ?? 0) * 7 + (duration.days ?? 0)) *
                MILLISECONDS_PER_DAY +
            clockMilliseconds(duration);
    } else {
        const start = readDateInput({
            value: relativeTo,
            timeZone,
        });
        if (start === undefined) return undefined;

        const measured = elapsedMilliseconds({
            epochMilliseconds: start.getTime(),
            duration,
            timeZone,
        });
        if (measured === undefined) return undefined;

        length = measured;
    }

    return Number.isFinite(length) ? length : undefined;
}
