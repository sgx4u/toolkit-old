import type { FoundDateType } from "../types/natural-language.type.js";
import { isArgumentsObject } from "../utils/arguments.util.js";
import { readNowInput } from "../utils/date-input.util.js";
import { findEnglishDates } from "../utils/natural-language.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { FindDatesInTextArgumentsType } from "./find-dates-in-text.type.js";

/**
 * Finds English date phrases in a longer text.
 *
 * The call takes the text itself or one arguments object. Unrecognized text
 * gives an empty array. A length with no direction, as in `twice a day` or
 * `it lasted 3 weeks`, is not a date, and a match never starts inside a
 * number, so `3.5 days ago` has none. A phrase must end at a word boundary,
 * so `nowhere` is not `now` and `next weekend` is not `next week`. A clock
 * is part of the match only when it is a time, as in `tomorrow at 5`,
 * `tomorrow 5pm`, or `tomorrow at noon`, so `tomorrow 2 apples` matches
 * `tomorrow`. A match never starts or ends with a space, and
 * `text.slice(index, index + match.text.length)` is the match text. A year
 * after a comma is kept, as in `Dec 25, 2027`. Each result carries the
 * matched text, its index, and the instant, and a range also carries `end`.
 * An unusable `now`, `timeZone`, or `preferFuture` gives `[]`. A date
 * written as `YYYY-MM-DD` is midnight in `timeZone`. In `America/New_York`,
 * `2024-03-10` starts at `2024-03-10T05:00:00.000Z` and `2024-03-11` starts
 * at `2024-03-11T04:00:00.000Z`. A word that is also a month name matches
 * when a number follows it, so `I may 5 times` finds `may 5`. A day range
 * whose end is not a real day finds nothing. A range written with an en
 * dash or an em dash is not a range: `Dec 24–26` finds only `Dec 24`.
 * Nothing throws, no input is mutated, and the returned dates are new.
 * A date on a day the zone skipped whole, such as 2011-12-30 in
 * `Pacific/Apia`, written out in the text is not found.
 *
 * @returns The matches in the order they appear, or `[]` when none are
 * found or an option cannot be used.
 * @example
 * findDatesInText({
 *   text: "See you tomorrow",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.text // "tomorrow"
 * findDatesInText({
 *   text: "See you tomorrow",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.index // 8
 * findDatesInText({
 *   text: "See you tomorrow",
 *   now: "2026-11-26T12:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.start.toISOString() // "2026-11-27T00:00:00.000Z"
 * findDatesInText({
 *   text: "Dec 25",
 *   now: "2026-12-26T00:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.start.toISOString() // "2027-12-25T00:00:00.000Z"
 * findDatesInText({
 *   text: "Dec 25",
 *   now: "2026-12-26T00:00:00Z",
 *   timeZone: "UTC",
 *   preferFuture: false,
 * })[0]?.start.toISOString() // "2026-12-25T00:00:00.000Z"
 * @see {@link parseNaturalDate} Parses one English date phrase.
 * @see {@link parseNaturalDateRange} Parses one English range.
 */
export function findDatesInText(
    input: string | FindDatesInTextArgumentsType,
): FoundDateType[] {
    const {
        text,
        now,
        timeZone,
        preferFuture: preferFutureOption,
    }: FindDatesInTextArgumentsType = isArgumentsObject(input)
        ? input
        : { text: input };
    const preferFuture = preferFutureOption ?? true;

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return [];

    const nowInstant = readNowInput({ now, timeZone: zone })?.getTime();
    if (nowInstant === undefined) return [];

    return findEnglishDates({
        text,
        now: nowInstant,
        timeZone: zone,
        preferFuture,
    });
}
