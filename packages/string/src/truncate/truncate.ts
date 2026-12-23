import type { TruncationLocationType } from "../types/truncation-location.type.js";
import { toCount } from "../utils/count.util.js";
import { createBoundaryTest } from "../utils/grapheme-match.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { TruncateArgumentsType } from "./truncate.type.js";

/**
 * Shortens `text` to `maximumLength` units and adds an omission.
 *
 * The call takes one arguments object. The cut is always on a unit boundary.
 * When `separator` is set and `location` is `"end"`, the kept text is trimmed
 * back to the last separator that sits on a grapheme boundary, so a word that
 * ends exactly at the cut stays. The point
 * between `\r` and `\n` still counts as a boundary. If the omission is longer
 * than `maximumLength`, a unit-sliced omission is returned. The default
 * omission is the ellipsis character. `NaN` and a negative length are `0`,
 * and a fraction is cut to a whole number. Nothing throws and no input is
 * mutated.
 *
 * @decision `separator` is literal text, never a pattern.
 * @example
 * truncate({ text: "hello world", maximumLength: 8 }) // "hello w…"
 * truncate({ text: "hello world", maximumLength: 8, separator: " " }) // "hello…"
 * truncate({ text: "hello world foo", maximumLength: 12, separator: " " }) // "hello world…"
 * truncate({ text: "abcdef", maximumLength: 4, location: "start" }) // "…def"
 * truncate({ text: "hi", maximumLength: 5 }) // "hi"
 * @see {@link truncateToBytes} Shortens text to a UTF-8 byte budget.
 * @see {@link truncateToDisplayWidth} Shortens text to a column budget.
 * @see {@link getExcerpt} Shortens text at a word boundary.
 */
export function truncate({
    text,
    maximumLength,
    omission = "\u2026",
    location = "end",
    unit = "grapheme",
    separator,
}: TruncateArgumentsType): string {
    const limit = toCount(maximumLength);
    const units = splitIntoUnits(text, unit);
    const omissionUnits = splitIntoUnits(omission, unit);
    if (
        location === "end" &&
        separator !== undefined &&
        units.length > limit &&
        omissionUnits.length < limit
    ) {
        const contentLength = limit - omissionUnits.length;
        const trimmed = trimToSeparator({
            text,
            head: units.slice(0, contentLength).join(""),
            separator,
        });

        return trimmed + omissionUnits.join("");
    }

    return truncateUnits(units, limit, omissionUnits, location);
}

/**
 * Truncates unit arrays without cutting a unit.
 */
function truncateUnits(
    units: readonly string[],
    maximumLength: number,
    omission: readonly string[],
    location: TruncationLocationType,
): string {
    if (units.length <= maximumLength) return units.join("");
    if (omission.length >= maximumLength) {
        return omission.slice(0, maximumLength).join("");
    }

    const contentLength = maximumLength - omission.length;
    if (location === "start") {
        return (
            omission.join("") +
            units.slice(units.length - contentLength).join("")
        );
    }

    if (location === "middle") {
        const headLength = Math.ceil(contentLength / 2);
        const tailLength = contentLength - headLength;
        return (
            units.slice(0, headLength).join("") +
            omission.join("") +
            units.slice(units.length - tailLength).join("")
        );
    }

    return units.slice(0, contentLength).join("") + omission.join("");
}

/**
 * Trims `head`, the start of `text` that fits, back to the last separator that
 * sits on a grapheme boundary. A separator right after `head` keeps all of it.
 */
function trimToSeparator({
    text,
    head,
    separator,
}: {
    text: string;
    head: string;
    separator: string;
}): string {
    const index = findLastWholeGraphemeMatch({
        haystack: text,
        search: separator,
        fromIndex: head.length,
        isBoundary: createBoundaryTest(text),
    });

    return index === -1 ? head : text.slice(0, index);
}

/**
 * Returns the index of the last match of `search` that starts at or before
 * `fromIndex` and starts and ends on a grapheme boundary, or `-1`.
 */
function findLastWholeGraphemeMatch({
    haystack,
    search,
    fromIndex,
    isBoundary,
}: {
    haystack: string;
    search: string;
    fromIndex: number;
    isBoundary: (index: number) => boolean;
}): number {
    if (search.length === 0) return -1;

    const accepts = (index: number): boolean =>
        isBoundary(index) && isBoundary(index + search.length);

    let index = haystack.lastIndexOf(search, fromIndex);
    while (index > 0 && !accepts(index)) {
        index = haystack.lastIndexOf(search, index - 1);
    }

    return index === -1 || accepts(index) ? index : -1;
}
