import { readInteger, readIntegerInRange } from "../utils/integer.util.js";
import {
    daysInGregorianMonth,
    isoWeekdayNumber,
} from "../utils/gregorian.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetNthWeekdayOfMonthArgumentsType } from "./get-nth-weekday-of-month.type.js";
import { dateFromInstant } from "../utils/date-input.util.js";
import { startOfExistingCivilDay } from "../utils/wall-time.util.js";

/**
 * Returns the start of the nth weekday in a month.
 *
 * `occurrence` `1` is the first and `-1` is the last. `5` is the fifth,
 * which does not exist in every month and then gives `undefined`. The
 * result is the start of that day in `timeZone`. A `year` that is not an
 * integer from -271821 to 275760, a month outside 1 through 12, a weekday
 * outside 1 through 7, an `occurrence` that is not an integer from 1
 * through 5 or from -5 through -1, a missing occurrence, or a time zone
 * the runtime cannot use gives `undefined`. The result is a new `Date`.
 * A day the zone skipped whole, such as 2011-12-30 in `Pacific/Apia`,
 * gives `undefined`.
 *
 * @example
 * getNthWeekdayOfMonth({ year: 2026, month: 11, weekday: 4, occurrence: 4, timeZone: "UTC" })?.toISOString() // "2026-11-26T00:00:00.000Z"
 * getNthWeekdayOfMonth({ year: 2026, month: 2, weekday: 1, occurrence: -1, timeZone: "UTC" })?.toISOString() // "2026-02-23T00:00:00.000Z"
 * getNthWeekdayOfMonth({ year: 2026, month: 2, weekday: 1, occurrence: 5, timeZone: "UTC" }) // undefined
 * @see {@link getNextWeekday} Returns the start of the next matching weekday.
 * @see {@link getPreviousWeekday} Returns the start of the previous matching weekday.
 * @see {@link getWeekOfMonth} Returns the week of the month.
 * @see {@link getNthBusinessDayOfMonth} Returns the start of the nth business day of a month.
 */
export function getNthWeekdayOfMonth(
    getNthWeekdayOfMonthArguments: GetNthWeekdayOfMonthArgumentsType,
): Date | undefined {
    const {
        year,
        month,
        weekday,
        occurrence,
        timeZone: timeZoneOption,
    } = getNthWeekdayOfMonthArguments;
    const timeZone = resolveTimeZone({ timeZone: timeZoneOption });
    if (timeZone === undefined) return undefined;

    const monthNumber = readIntegerInRange({
        value: month,
        minimum: 1,
        maximum: 12,
    });
    const weekdayNumber = readIntegerInRange({
        value: weekday,
        minimum: 1,
        maximum: 7,
    });
    const occurrenceNumber = readInteger(occurrence);
    if (
        monthNumber === undefined ||
        weekdayNumber === undefined ||
        occurrenceNumber === undefined
    ) {
        return undefined;
    }
    if (
        occurrenceNumber === 0 ||
        occurrenceNumber > 5 ||
        occurrenceNumber < -5
    ) {
        return undefined;
    }

    if (!Number.isInteger(year) || year < -271_821 || year > 275_760) {
        return undefined;
    }

    const firstWeekday = isoWeekdayNumber({
        year,
        month: monthNumber,
        day: 1,
    });
    const daysUntilFirst = (weekdayNumber - firstWeekday + 7) % 7;
    const firstMatchingDay = 1 + daysUntilFirst;
    const length = daysInGregorianMonth({
        year,
        month: monthNumber,
    });
    const lastIndex = Math.floor((length - firstMatchingDay) / 7);
    const indexFromStart =
        occurrenceNumber > 0
            ? occurrenceNumber - 1
            : lastIndex + occurrenceNumber + 1;
    const day = firstMatchingDay + indexFromStart * 7;
    if (indexFromStart < 0 || day > length) return undefined;

    const start = startOfExistingCivilDay({
        date: { year, month: monthNumber, day },
        timeZone,
    });
    return start === undefined ? undefined : dateFromInstant(start);
}
