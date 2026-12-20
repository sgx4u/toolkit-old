import type { AddDurationArgumentsType } from "../add-duration/add-duration.type.js";
import { addDurationToInstant } from "./arithmetic.util.js";
import { dateFromInstant, readDateInput } from "./date-input.util.js";
import { negatedDuration, readDuration } from "./duration.util.js";
import {
    resolveDisambiguation,
    resolveOverflow,
    resolveTimeZone,
} from "./time-zone.util.js";

/**
 * Moves a date by a duration, for `addDuration` and `subtractDuration`.
 *
 * @returns A new `Date`, or `undefined` when `date`, `duration`, or an option is not usable, or `"reject"` hits a day or time that does not exist.
 */
export function shiftDate({
    shiftArguments,
    direction,
}: {
    shiftArguments: AddDurationArgumentsType;
    direction: 1 | -1;
}): Date | undefined {
    // Only these fields are read, so a configured `now` clock does not run.
    const { date, duration, timeZone, disambiguation, overflow } =
        shiftArguments;
    const zone = resolveTimeZone({ timeZone });
    const resolvedOverflow = resolveOverflow({ value: overflow });
    const resolvedDisambiguation = resolveDisambiguation({
        value: disambiguation,
    });
    if (
        zone === undefined ||
        resolvedOverflow === undefined ||
        resolvedDisambiguation === undefined
    ) {
        return undefined;
    }

    const start = readDateInput({ value: date, timeZone: zone });
    const checked = readDuration(duration);
    if (start === undefined || checked === undefined) return undefined;

    const instant = addDurationToInstant({
        epochMilliseconds: start.getTime(),
        duration: direction === 1 ? checked : negatedDuration(checked),
        timeZone: zone,
        disambiguation: resolvedDisambiguation,
        overflow: resolvedOverflow,
    });
    if (instant === undefined) return undefined;

    return dateFromInstant(instant);
}
