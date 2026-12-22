import { parseWithPattern } from "../utils/parse-pattern.util.js";
import type { ParseDateWithPatternArgumentsType } from "./parse-date-with-pattern.type.js";

/**
 * Parses text written with the same tokens as `formatDate`.
 *
 * Numeric tokens are matched exactly. Month names, weekday names, eras,
 * and AM/PM are matched from `Intl` for `locale`, using the Gregorian
 * calendar. `MMMM` reads the month name as it is inside a date and `LLLL`
 * reads it on its own. A day that does not exist gives `undefined`; the
 * parser does not roll it into the next month. Missing fields come from
 * `referenceDate`, except time fields, which become zero when any date
 * field is present. Tokens that `formatDate` can write but this cannot
 * read (`yy`, `Y`, `Q`, `w`, `D`, `e`, `X`, `x`, `O`, `z`, `VV`), an
 * unknown token, a pattern of more than 500 pieces, and an unusable
 * locale, zone, or `disambiguation` give `undefined`. An ambiguous name,
 * such as the narrow month `J`, gives `undefined`. An unpadded token
 * reads one or two digits and gives digits back to the next token, so
 * `Hmm` reads `930` as 9:30. `K` is hour 0 through 11 and `h` is 1
 * through 12. With an era, `y` is the year of the era, so it must be 1 or
 * more: `AD 0` and `BC 0` give `undefined`, and `BC 1` is ISO year 0.
 * `"compatible"` moves a skipped wall time forward by the gap and keeps
 * the earlier instant of a repeated time. `"reject"` on a skip or a
 * repeat gives `undefined`. A result outside the `Date` range gives
 * `undefined`.
 * A date on a day the zone skipped whole, such as 2011-12-30 in
 * `Pacific/Apia`, gives `undefined`.
 *
 * @example
 * parseDateWithPattern({
 *     value: "2026-11-26 03:30",
 *     pattern: "yyyy-MM-dd HH:mm",
 *     timeZone: "Asia/Kolkata",
 * })?.toISOString(); // "2026-11-25T22:00:00.000Z"
 * parseDateWithPattern({
 *     value: "November 26, 2026",
 *     pattern: "MMMM d, yyyy",
 *     timeZone: "UTC",
 *     locale: "en-US",
 * })?.toISOString(); // "2026-11-26T00:00:00.000Z"
 * parseDateWithPattern({
 *     value: "3:30 PM",
 *     pattern: "h:mm a",
 *     timeZone: "UTC",
 *     locale: "en-US",
 *     referenceDate: "2026-11-26T00:00:00Z",
 * })?.toISOString(); // "2026-11-26T15:30:00.000Z"
 * parseDateWithPattern({
 *     value: "2026-02-30",
 *     pattern: "yyyy-MM-dd",
 *     timeZone: "UTC",
 * }); // undefined
 * @see {@link formatDate} Writes text with the same tokens.
 * @see {@link matchesDatePattern} Reports whether text fits a pattern.
 * @see {@link parseLocaleDate} Parses a locale's numeric date.
 * @see {@link detectDatePattern} Finds the patterns that read a list of texts.
 */
export function parseDateWithPattern(
    parseDateWithPatternArguments: ParseDateWithPatternArgumentsType,
): Date | undefined {
    const { value, pattern, timeZone, locale, referenceDate, disambiguation } =
        parseDateWithPatternArguments;

    return parseWithPattern({
        value,
        pattern,
        timeZone,
        locale,
        referenceDate,
        disambiguation,
    });
}
