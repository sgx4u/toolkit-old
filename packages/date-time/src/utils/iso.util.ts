import type { DisambiguationType } from "../types/options.type.js";
import { dateFromInstant } from "./date-input.util.js";
import { padTwoDigits as pad } from "./english-names.util.js";
import {
    isRealGregorianDay,
    utcEpochMilliseconds,
    type GregorianPartsType,
} from "./gregorian.util.js";
import { parseOffsetText } from "./offset-text.util.js";
import { instantFromWallTime, readDateParts } from "./time-zone.util.js";

/** A lenient ISO date-time, including an optional RFC 9557 zone suffix. */
export type LenientIsoDateTimeType = {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
    offsetMinutes?: number;
    timeZoneName?: string;
};

const yearPattern = "(?<year>\\d{4}|[+-]\\d{6})";

const calendarExpression = new RegExp(
    "^" + yearPattern + "-(?<month>\\d{2})-(?<day>\\d{2})$",
);

const lenientDateTimeExpression = new RegExp(
    "^" +
        yearPattern +
        "-(?<month>\\d{2})-(?<day>\\d{2})" +
        "[Tt](?<hour>\\d{2}):(?<minute>\\d{2})" +
        "(?::(?<second>\\d{2})(?:\\.(?<fraction>\\d+))?)?" +
        "(?<offset>[Zz]|[+-]\\d{2}(?::\\d{2}(?::\\d{2})?|\\d{2}(?:\\d{2})?))?" +
        "(?:\\[(?<zone>[^\\]]+)\\])?" +
        "$",
);

/**
 * Parses a `YYYY-MM-DD` string into a real calendar day.
 *
 * A year outside 0000 through 9999 is written with a sign and six digits,
 * such as `+012345` or `-000001`. `-000000` is not a year.
 *
 * @returns The calendar fields, or `undefined` when the day does not exist.
 */
export function parseCalendarText(
    value: string,
): { year: number; month: number; day: number } | undefined {
    const groups = calendarExpression.exec(value)?.groups;
    if (groups === undefined) return undefined;

    const year = readYear(groups.year as string);
    const month = Number(groups.month);
    const day = Number(groups.day);
    if (year === undefined || !isRealGregorianDay({ year, month, day })) {
        return undefined;
    }

    return { year, month, day };
}

/**
 * Parses an ISO date-time, allowing extra fractional digits and a zone suffix.
 *
 * Fractions longer than three digits are truncated to milliseconds. An
 * offset is `Z`, `±HH:mm`, `±HHmm`, or either with seconds. A missing
 * offset is allowed; the caller decides whether a default zone can fill
 * it. The calendar day must exist.
 *
 * @returns The fields, or `undefined` when the text does not match.
 */
export function parseLenientIsoDateTime(
    value: string,
): LenientIsoDateTimeType | undefined {
    const groups = lenientDateTimeExpression.exec(value)?.groups;
    if (groups === undefined) return undefined;

    const year = readYear(groups.year as string);
    const month = Number(groups.month);
    const day = Number(groups.day);
    const hour = Number(groups.hour);
    const minute = Number(groups.minute);
    const second = groups.second === undefined ? 0 : Number(groups.second);
    if (
        year === undefined ||
        !isRealGregorianDay({ year, month, day }) ||
        hour > 23 ||
        minute > 59 ||
        second > 59
    ) {
        return undefined;
    }

    const parsed: LenientIsoDateTimeType = {
        year,
        month,
        day,
        hour,
        minute,
        second,
        millisecond: truncateFraction(groups.fraction),
    };
    if (groups.offset !== undefined) {
        const offsetMinutes = parseOffsetText(groups.offset);
        if (offsetMinutes === undefined) return undefined;

        parsed.offsetMinutes = offsetMinutes;
    }

    if (groups.zone !== undefined) {
        parsed.timeZoneName = groups.zone;
    }

    return parsed;
}

/**
 * Writes a calendar date as `YYYY-MM-DD`.
 *
 * A year outside 0 through 9999 is written with a sign and six digits, as
 * ISO 8601 expanded years are.
 */
export function formatCalendarText({
    year,
    month,
    day,
}: {
    year: number;
    month: number;
    day: number;
}): string {
    return `${formatYear(year)}-${pad(month)}-${pad(day)}`;
}

/**
 * The date for a wall-clock time read from text, or `undefined` when it cannot be placed on the day the text names.
 *
 * A zone that skipped a whole day has no instant on it: the time lands on
 * the following day, so the text names no real date there.
 */
export function dateFromWrittenWallTime({
    parts,
    timeZone,
    disambiguation,
}: {
    parts: GregorianPartsType;
    timeZone: string;
    disambiguation: DisambiguationType;
}): Date | undefined {
    const date = dateFromWallTime({ parts, timeZone, disambiguation });
    if (date === undefined) return undefined;

    const landed = readDateParts({
        epochMilliseconds: date.getTime(),
        timeZone,
    });
    return landed.day === parts.day ? date : undefined;
}

/**
 * The date for a wall-clock time, or `undefined` when it cannot be placed.
 *
 * A time that a zone skips or repeats under `"reject"`, and a time outside
 * the `Date` range, have no instant.
 */
export function dateFromWallTime({
    parts,
    timeZone,
    disambiguation,
}: {
    parts: GregorianPartsType;
    timeZone: string;
    disambiguation: DisambiguationType;
}): Date | undefined {
    const instant = instantFromWallTime({
        parts,
        timeZone,
        disambiguation,
    });
    if (instant === undefined) return undefined;

    return dateFromInstant(instant);
}

/**
 * The date named by a lenient ISO date-time.
 *
 * When an offset and a bracketed zone both exist and disagree, the result
 * is `undefined`. A missing offset uses `defaultTimeZone`, which the caller
 * has already checked.
 *
 * @returns The date, or `undefined` when the text cannot be placed.
 */
export function dateFromLenientIso({
    parsed,
    defaultTimeZone,
    disambiguation,
}: {
    parsed: LenientIsoDateTimeType;
    defaultTimeZone: string | undefined;
    disambiguation: DisambiguationType;
}): Date | undefined {
    const wall = {
        year: parsed.year,
        month: parsed.month,
        day: parsed.day,
        hour: parsed.hour,
        minute: parsed.minute,
        second: parsed.second,
        millisecond: parsed.millisecond,
    };
    if (parsed.offsetMinutes !== undefined) {
        const instant =
            utcEpochMilliseconds({
                year: parsed.year,
                monthIndex: parsed.month - 1,
                day: parsed.day,
                hour: parsed.hour,
                minute: parsed.minute,
                second: parsed.second,
                millisecond: parsed.millisecond,
            }) -
            parsed.offsetMinutes * 60_000;
        if (parsed.timeZoneName !== undefined) {
            try {
                const zoneOffset = readDateParts({
                    epochMilliseconds: instant,
                    timeZone: parsed.timeZoneName,
                }).offsetMinutes;
                if (Math.abs(zoneOffset - parsed.offsetMinutes) > 0.001) {
                    return undefined;
                }
            } catch {
                return undefined;
            }
        }

        return dateFromInstant(instant);
    }

    const zone = parsed.timeZoneName ?? defaultTimeZone;
    if (zone === undefined) return undefined;

    return dateFromWrittenWallTime({
        parts: wall,
        timeZone: zone,
        disambiguation,
    });
}

/** @returns The year, or `undefined` for `-000000`. */
function readYear(text: string): number | undefined {
    return text === "-000000" ? undefined : Number(text);
}

/**
 * @returns Milliseconds, truncating extra digits.
 */
function truncateFraction(fraction: string | undefined): number {
    if (fraction === undefined) return 0;

    return Number(fraction.slice(0, 3).padEnd(3, "0"));
}

/**
 * @returns Four digits from 0 through 9999, otherwise a sign and six digits.
 */
function formatYear(year: number): string {
    if (year >= 0 && year <= 9999) return String(year).padStart(4, "0");

    return `${year < 0 ? "-" : "+"}${String(Math.abs(year)).padStart(6, "0")}`;
}
