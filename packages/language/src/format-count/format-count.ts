import { formatEnglishCount } from "../utils/english-count.util.js";
import { readLocale } from "../utils/locale.util.js";
import type { FormatCountArgumentsType } from "./format-count.type.js";

/**
 * Formats a count and the matching English noun.
 *
 * The number is formatted with `Intl.NumberFormat`, and the noun is
 * singular when the formatted number reads as `1`. Every other finite
 * count uses the plural, and `-0` is shown as `0`. The noun is read as
 * `pluralize` reads it, so in `cup of coffee` it is `cup`. An empty noun adds
 * nothing after the number. A non-finite count gives `undefined`. A
 * malformed `locale` is ignored and the number is formatted as English.
 * Nothing throws and no input is mutated.
 *
 * @example
 * formatCount({ text: "apple", count: 1 }) // "1 apple"
 * formatCount({ text: "apple", count: 2 }) // "2 apples"
 * formatCount({ text: "cup of coffee", count: 2 }) // "2 cups of coffee"
 * formatCount({ text: "", count: 2 }) // "2"
 * formatCount({ text: "cat", count: Number.POSITIVE_INFINITY }) // undefined
 * @see {@link getOrdinal} Writes an English ordinal such as `1st`.
 */
export function formatCount(
    input: FormatCountArgumentsType,
): string | undefined {
    if (!Number.isFinite(input.count)) return undefined;

    const locale = readLocale(input.locale) ?? ["en"];
    return formatEnglishCount({
        text: input.text,
        count: input.count,
        locale,
    });
}
