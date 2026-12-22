import {
    createDayClock,
    weekdayOfDay,
    type DayClockType,
} from "../utils/civil-day.util.js";
import { readWorkingDays } from "../utils/business-config.util.js";
import { readDateList } from "../utils/compare.util.js";
import { dateFromInstant, readDateInput } from "../utils/date-input.util.js";
import { skippedDaysOf } from "../utils/skipped-days.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { WeekdayType } from "../types/time.type.js";
import type {
    DateStreakRunType,
    DateStreakType,
    GetDateStreakArgumentsType,
} from "./get-date-streak.type.js";

/**
 * Returns the current and longest streaks of a list of activity dates.
 *
 * Each instant counts for its calendar day in `timeZone`, and several
 * instants on one day count once. Activity after `date` is ignored.
 * `current` is the run that ends on the calendar day of `date`, or on the
 * previous day that can hold a streak, so a streak stays alive until that
 * day ends. `longest` is the longest run in the activity up to `date`.
 * When two runs share that length, the earlier one is returned. `start`
 * and `end` of a run are the starts of its first and last active days.
 * `restDays` are ISO weekdays that neither break nor lengthen a run, so a
 * Friday and the next Monday stay one run when Saturday and Sunday are
 * rest days. Activity on a rest day is ignored. A day the zone skipped
 * whole, such as 2011-12-30 in `Pacific/Apia`, also neither breaks nor
 * lengthens a run. A clock change does not split a run. An empty `dates`
 * list gives `{ current: undefined, longest: undefined }`. An unusable
 * date, zone, or weekday gives `undefined`. The work is linear in the
 * number of dates after a sort of the unique days. The inputs are not
 * mutated, and the returned `Date` objects are new.
 *
 * @returns The streaks, or `undefined` when the call has no usable answer.
 * @example
 * getDateStreak({
 *     dates: [
 *         "2026-11-24T12:00:00Z",
 *         "2026-11-25T08:00:00Z",
 *         "2026-11-26T18:00:00Z",
 *     ],
 *     date: "2026-11-26T20:00:00Z",
 *     timeZone: "UTC",
 * })?.current?.length // 3
 * @example
 * getDateStreak({
 *     dates: ["2026-11-20T12:00:00Z", "2026-11-23T12:00:00Z"],
 *     date: "2026-11-23T18:00:00Z",
 *     timeZone: "UTC",
 *     restDays: [6, 7],
 * })?.current?.length // 2
 * @see {@link removeDuplicateDates} Keeps the first date of each calendar day.
 * @see {@link isSameUnit} Reports whether two dates fall on the same day.
 * @see {@link startOfUnit} Returns the start of a calendar day.
 * @see {@link differenceInCalendarUnit} Counts calendar days between two dates.
 */
export function getDateStreak(
    getDateStreakArguments: GetDateStreakArgumentsType,
): DateStreakType | undefined {
    const { dates, date, timeZone, restDays = [] } = getDateStreakArguments;
    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const restWeekdays = readWorkingDays({ workingDays: restDays });
    if (restWeekdays === undefined) return undefined;

    const instant = readDateInput({ value: date, timeZone: zone });
    const activity = readDateList({ values: dates, timeZone: zone });
    if (instant === undefined || activity === undefined) return undefined;

    const clock = createDayClock({ timeZone: zone });
    const skippedDays = new Set(skippedDaysOf(zone));
    const restDaysSet = new Set(restWeekdays);
    const dateTime = instant.getTime();
    const today = clock.dayOf({ epochMilliseconds: dateTime });
    const activeDays = collectActiveDays({
        activity,
        dateTime,
        clock,
        restDays: restDaysSet,
        skippedDays,
    });

    return {
        current: currentRun({
            activeDays,
            today,
            clock,
            restDays: restDaysSet,
            skippedDays,
        }),
        longest: longestRun({
            activeDays,
            clock,
            restDays: restDaysSet,
            skippedDays,
        }),
    };
}

/** Unique active days at or before `date`, skipping rest and skipped days. */
function collectActiveDays({
    activity,
    dateTime,
    clock,
    restDays,
    skippedDays,
}: {
    activity: readonly Date[];
    dateTime: number;
    clock: DayClockType;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): number[] {
    const unique = new Set<number>();
    for (const instant of activity) {
        const epochMilliseconds = instant.getTime();
        if (epochMilliseconds > dateTime) continue;

        const day = clock.dayOf({ epochMilliseconds });
        if (skippedDays.has(day) || restDays.has(weekdayOfDay(day))) continue;

        unique.add(day);
    }

    return [...unique].sort((left, right) => left - right);
}

/** The run that is still alive at `today`, if any. */
function currentRun({
    activeDays,
    today,
    clock,
    restDays,
    skippedDays,
}: {
    activeDays: readonly number[];
    today: number;
    clock: DayClockType;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): DateStreakRunType | undefined {
    if (activeDays.length === 0) return undefined;

    const lastActive = activeDays[activeDays.length - 1] as number;
    if (lastActive === today) {
        return runEndingAt({
            activeDays,
            endIndex: activeDays.length - 1,
            clock,
            restDays,
            skippedDays,
        });
    }

    const previous = previousStreakDay({
        day: today,
        restDays,
        skippedDays,
    });
    if (previous === undefined || lastActive !== previous) return undefined;

    return runEndingAt({
        activeDays,
        endIndex: activeDays.length - 1,
        clock,
        restDays,
        skippedDays,
    });
}

/** The longest run, and the earlier one when two share that length. */
function longestRun({
    activeDays,
    clock,
    restDays,
    skippedDays,
}: {
    activeDays: readonly number[];
    clock: DayClockType;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): DateStreakRunType | undefined {
    if (activeDays.length === 0) return undefined;

    let bestStart = 0;
    let bestEnd = 0;
    let runStart = 0;
    for (let index = 1; index <= activeDays.length; index += 1) {
        const continues =
            index < activeDays.length &&
            isNextStreakDay({
                earlier: activeDays[index - 1] as number,
                later: activeDays[index] as number,
                restDays,
                skippedDays,
            });
        if (continues) continue;

        if (index - 1 - runStart > bestEnd - bestStart) {
            bestStart = runStart;
            bestEnd = index - 1;
        }
        runStart = index;
    }

    return runFromDays({
        startDay: activeDays[bestStart] as number,
        endDay: activeDays[bestEnd] as number,
        length: bestEnd - bestStart + 1,
        clock,
    });
}

/** The run that ends at `endIndex` in the sorted active days. */
function runEndingAt({
    activeDays,
    endIndex,
    clock,
    restDays,
    skippedDays,
}: {
    activeDays: readonly number[];
    endIndex: number;
    clock: DayClockType;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): DateStreakRunType | undefined {
    let startIndex = endIndex;
    while (
        startIndex > 0 &&
        isNextStreakDay({
            earlier: activeDays[startIndex - 1] as number,
            later: activeDays[startIndex] as number,
            restDays,
            skippedDays,
        })
    ) {
        startIndex -= 1;
    }

    return runFromDays({
        startDay: activeDays[startIndex] as number,
        endDay: activeDays[endIndex] as number,
        length: endIndex - startIndex + 1,
        clock,
    });
}

/** A run as new dates at the start of its first and last days. */
function runFromDays({
    startDay,
    endDay,
    length,
    clock,
}: {
    startDay: number;
    endDay: number;
    length: number;
    clock: DayClockType;
}): DateStreakRunType | undefined {
    const start = dateFromInstant(clock.startOf({ day: startDay }));
    const end = dateFromInstant(clock.startOf({ day: endDay }));
    if (start === undefined || end === undefined) return undefined;

    return { length, start, end };
}

/** Whether `later` is the next day that can hold a streak after `earlier`. */
function isNextStreakDay({
    earlier,
    later,
    restDays,
    skippedDays,
}: {
    earlier: number;
    later: number;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): boolean {
    return previousStreakDay({ day: later, restDays, skippedDays }) === earlier;
}

/**
 * The previous day that can hold a streak.
 *
 * Rest weekdays and days the zone skipped are walked over. Sixteen steps
 * cover a week of rest days and a skipped day.
 */
function previousStreakDay({
    day,
    restDays,
    skippedDays,
}: {
    day: number;
    restDays: ReadonlySet<WeekdayType>;
    skippedDays: ReadonlySet<number>;
}): number | undefined {
    if (restDays.size === 7) return undefined;

    let candidate = day - 1;
    for (let step = 0; step < 16; step += 1) {
        if (
            !skippedDays.has(candidate) &&
            !restDays.has(weekdayOfDay(candidate))
        ) {
            return candidate;
        }
        candidate -= 1;
    }

    return undefined;
}
