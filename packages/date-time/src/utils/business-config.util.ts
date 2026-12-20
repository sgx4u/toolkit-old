import type {
    TimeOfDayType,
    TimeRangeType,
    WeekdayType,
} from "../types/time.type.js";
import type { ParsedRangeType } from "./civil-day.util.js";
import { readTimeOfDay } from "./time-of-day.util.js";

const timeExpression =
    /^(?<hour>\d{1,2}):(?<minute>\d{2})(?::(?<second>\d{2})(?:\.(?<fraction>\d{1,3}))?)?(?:\s*(?<period>a\.?m\.?|p\.?m\.?))?$/i;

/**
 * Working days of a business calendar.
 *
 * @returns The same list, or `undefined` when a day is outside 1 through 7.
 */
export function readWorkingDays({
    workingDays,
}: {
    workingDays: readonly WeekdayType[];
}): readonly WeekdayType[] | undefined {
    for (const day of workingDays) {
        if (!Number.isInteger(day) || day < 1 || day > 7) return undefined;
    }

    return workingDays;
}

/** The ISO weekdays that are not working days, Monday first. */
export function weekendDaysOf(workingDays: readonly number[]): WeekdayType[] {
    return ([1, 2, 3, 4, 5, 6, 7] as const).filter(
        (weekday) => !workingDays.includes(weekday),
    );
}

/**
 * Working windows with their bounds parsed, in the same order.
 *
 * @returns The windows, or `undefined` when a bound is not a time of day.
 */
export function readBusinessHours({
    businessHours,
}: {
    businessHours: readonly TimeRangeType[];
}): ParsedRangeType[] | undefined {
    const ranges: ParsedRangeType[] = [];
    for (const range of businessHours) {
        const parsed = readTimeRange({ range });
        if (parsed === undefined) return undefined;

        ranges.push(parsed);
    }

    return ranges;
}

/**
 * One daily window.
 *
 * @returns The bounds and whether the window continues past midnight, or `undefined` when a bound is missing or not a time of day.
 */
export function readTimeRange({
    range,
}: {
    range: TimeRangeType;
}): ParsedRangeType | undefined {
    const start = readBound(range.start);
    const end = readBound(range.end);
    if (start === undefined || end === undefined) return undefined;

    const startValue = readTimeOfDay(start);
    const endValue = readTimeOfDay(end);
    if (startValue === undefined || endValue === undefined) return undefined;

    return {
        start,
        end,
        overnight: endValue <= startValue,
    };
}

/**
 * @returns The parsed time, or `undefined` when the bound is missing or not a time.
 */
function readBound(
    bound: string | TimeOfDayType | undefined,
): TimeOfDayType | undefined {
    if (typeof bound === "string") return parseBoundText(bound);
    if (bound === undefined) return undefined;

    return parseBoundText(formatBound(bound));
}

/**
 * A time of day from text.
 *
 * Accepted forms are `H:mm`, `HH:mm`, `HH:mm:ss`, `HH:mm:ss.SSS`, and
 * 12-hour forms with `am` or `pm`.
 */
function parseBoundText(value: string): TimeOfDayType | undefined {
    const groups = timeExpression.exec(value.trim())?.groups;
    if (groups === undefined) return undefined;

    let hour = Number(groups.hour);
    const minute = Number(groups.minute);
    const second = groups.second === undefined ? 0 : Number(groups.second);
    const millisecond =
        groups.fraction === undefined
            ? 0
            : Number(groups.fraction.padEnd(3, "0"));
    if (minute > 59 || second > 59) return undefined;

    const period = groups.period?.toLowerCase().replaceAll(".", "");
    if (period === "am" || period === "pm") {
        if (hour < 1 || hour > 12) return undefined;
        if (period === "am") {
            hour = hour === 12 ? 0 : hour;
        } else {
            hour = hour === 12 ? 12 : hour + 12;
        }
    } else if (hour > 23) return undefined;

    return { hour, minute, second, millisecond };
}

/** A time of day as `HH:mm:ss.sss`. */
function formatBound(time: TimeOfDayType): string {
    return `${pad(time.hour)}:${pad(time.minute)}:${pad(time.second)}.${String(time.millisecond).padStart(3, "0")}`;
}

/**
 * @returns Two digits.
 */
function pad(value: number): string {
    return String(value).padStart(2, "0");
}
