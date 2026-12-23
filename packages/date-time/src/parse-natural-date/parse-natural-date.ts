import { isArgumentsObject } from "../utils/arguments.util.js";
import { readNowInput } from "../utils/date-input.util.js";
import { parseEnglishDate } from "../utils/natural-language.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { ParseNaturalDateArgumentsType } from "./parse-natural-date.type.js";

/**
 * Parses an English date phrase.
 *
 * The call takes the phrase itself or one arguments object. Recognized
 * phrases include `now`, `today`, `tomorrow`, `yesterday`, `tonight`,
 * `next Friday`, `in 3 days`, `3 weeks ago`, `a month from now`,
 * `in 2 hours`, `30 minutes ago`, `in an hour`, `half an hour ago`,
 * `next month`, `last year`, `Dec 25`,
 * `25 December 2026`, `2026-11-26`, and times such as `5pm`, `17:30`,
 * `noon`, and `midnight`, with or without `at`. `tonight` is 18:00, and a
 * bare hour from 1 to 11 after it is in the evening. A named day with no
 * time is midnight in `timeZone`, and a time with no day, such as `5pm`, is
 * today. A relative length such as `in 3 days` keeps the time of `now`. One
 * in hours or minutes (also written `hr` and `min`) counts elapsed time and
 * takes no clock. A week, month, quarter, or year named with `this`,
 * `next`, or `last` gives its first day, so `next month` is the 1st of the
 * next calendar month.
 * With `preferFuture: false`, a month and day with no year resolve to the
 * most recent occurrence. A day that some years lack, `Feb 29`, resolves to
 * the next leap year, or the previous one when `preferFuture` is false. A
 * phrase that is not recognized, a length with no direction such as
 * `3 days`, a number with a fraction such as `3.5 days ago`, or a result
 * outside the `Date` range, such as `in 99999999999 days`, gives
 * `undefined`. An unusable `timeZone`, `now`, or `preferFuture` also gives
 * `undefined`. Wall times use compatible disambiguation: a daylight-saving
 * gap that skips the chosen clock time moves forward by the gap, and a
 * repeated time keeps the earlier instant. In `America/Santiago`, midnight
 * on 2024-09-08 is `2024-09-08T04:00:00.000Z`. Nothing throws, no input is
 * mutated, and the returned date is new.
 * A date on a day the zone skipped whole, such as 2011-12-30 in
 * `Pacific/Apia`, written out in the phrase gives `undefined`.
 *
 * @returns A new `Date`, or `undefined` when the phrase is not recognized
 * or lands outside the `Date` range.
 * @example
 * parseNaturalDate({
 *   text: "tomorrow",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString() // "2026-11-27T00:00:00.000Z"
 * parseNaturalDate({
 *   text: "in 3 days",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString() // "2026-11-29T12:00:00.000Z"
 * parseNaturalDate({
 *   text: "half an hour ago",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString() // "2026-11-26T11:30:00.000Z"
 * parseNaturalDate({
 *   text: "next month",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString() // "2026-12-01T00:00:00.000Z"
 * parseNaturalDate({
 *   text: "next Friday at 4pm",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })?.toISOString() // "2026-12-04T16:00:00.000Z"
 * parseNaturalDate({
 *   text: "not a date",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * }) // undefined
 * @see {@link parseNaturalDateRange} Parses an English range.
 * @see {@link findDatesInText} Finds date phrases inside a longer text.
 * @see {@link parseNaturalRecurrence} Reads a repeat phrase from English.
 */
export function parseNaturalDate(
    input: string | ParseNaturalDateArgumentsType,
): Date | undefined {
    const {
        text,
        timeZone,
        now: nowInput,
        preferFuture: preferFutureOption,
    }: ParseNaturalDateArgumentsType = isArgumentsObject(input)
        ? input
        : { text: input };
    const preferFuture = preferFutureOption ?? true;

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const now = readNowInput({ now: nowInput, timeZone: zone })?.getTime();
    if (now === undefined) return undefined;

    return parseEnglishDate({
        text,
        now,
        timeZone: zone,
        preferFuture,
    });
}
