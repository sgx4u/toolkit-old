import type { IntervalType } from "../types/interval.type.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readNowInput } from "../utils/date-input.util.js";
import { parseEnglishRange } from "../utils/natural-language.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { ParseNaturalDateRangeArgumentsType } from "./parse-natural-date-range.type.js";

/**
 * Parses an English date range.
 *
 * The call takes the phrase itself or one arguments object. Recognized
 * ranges include `from Monday to Wednesday`, `Dec 24-26`, `this weekend`,
 * `next week`, `last month`, `this quarter`, and `next year` (`this`,
 * `next`, and `last` go with `week`, `weekend`, `month`, `quarter`, and
 * `year`), `last 7 days`, `past 30 days`, `next 2 weeks`, `Q3 2026`,
 * `December 2026`, `2025`, and `year to date`. Quarters and years are
 * calendar ones. `last`, `past`, or `next` with a number from 1 to 9999 of
 * days, weeks, months, or years includes today: `last 7 days` is today and
 * the 6 days before it, and `next 7 days` is today and the 6 days after it.
 * `year to date` runs from 1 January through today. A phrase that is not a
 * range, including a single day such as `tomorrow`, gives `undefined`. A
 * span whose last day is before its first, such as `Dec 30-2`, gives
 * `undefined`, and both days of a span are in the same year. In
 * `from ... to ...`, an end with no year, such as `Monday` or `Jan 2`, is
 * its first occurrence on or after the start when it would come before it,
 * and an exact day before the start, as in
 * `from 2026-11-30 to 2026-11-26`, gives `undefined`. The interval is
 * half-open and includes the last named day, so the end is midnight at the
 * start of the following day. Each boundary is local midnight, using
 * compatible disambiguation. A skipped midnight moves forward by the
 * daylight-saving gap. Around the 2024 spring-forward in
 * `America/New_York`, `this weekend` with `now` of `2024-03-10T06:00:00Z`
 * starts at `2024-03-09T05:00:00.000Z` and ends at
 * `2024-03-11T04:00:00.000Z`. An unusable `timeZone`, `now`, or
 * `preferFuture` gives `undefined`. Nothing throws, no input is mutated,
 * and the returned dates are new.
 * A date on a day the zone skipped whole, such as 2011-12-30 in
 * `Pacific/Apia`, written out as either end gives `undefined`.
 *
 * @returns The interval, or `undefined` when the phrase is not a range.
 * @example
 * parseNaturalDateRange({
 *   text: "next week",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.start.toISOString() // "2026-11-30T00:00:00.000Z"
 * parseNaturalDateRange({
 *   text: "next week",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.end.toISOString() // "2026-12-07T00:00:00.000Z"
 * parseNaturalDateRange({
 *   text: "Dec 24-26",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.end.toISOString() // "2026-12-27T00:00:00.000Z"
 * parseNaturalDateRange({
 *   text: "last 7 days",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.start.toISOString() // "2026-11-20T00:00:00.000Z"
 * parseNaturalDateRange({
 *   text: "Q3 2026",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.end.toISOString() // "2026-10-01T00:00:00.000Z"
 * parseNaturalDateRange({
 *   text: "tomorrow",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * }) // undefined
 * @see {@link parseNaturalDate} Parses one English date phrase.
 * @see {@link createInterval} Builds a half-open interval from two instants.
 * @see {@link isWithinInterval} Tests whether a date falls inside an interval.
 * @see {@link findDatesInText} Finds English date phrases in a longer text.
 */
export function parseNaturalDateRange(
    input: string | ParseNaturalDateRangeArgumentsType,
): IntervalType | undefined {
    const {
        text,
        timeZone,
        now: nowInput,
        preferFuture: preferFutureOption,
    }: ParseNaturalDateRangeArgumentsType = isArgumentsObject(input)
        ? input
        : { text: input };
    const preferFuture = preferFutureOption ?? true;

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const now = readNowInput({ now: nowInput, timeZone: zone })?.getTime();
    if (now === undefined) return undefined;

    const parsed = parseEnglishRange({
        text,
        now,
        timeZone: zone,
        preferFuture,
        readsPeriods: true,
    });
    if (parsed?.end === undefined) return undefined;

    return { start: parsed.date, end: parsed.end };
}
