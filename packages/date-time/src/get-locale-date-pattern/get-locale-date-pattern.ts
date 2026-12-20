import { readNumericDateFormat } from "../utils/locale.util.js";
import type { GetLocaleDatePatternArgumentsType } from "./get-locale-date-pattern.type.js";

/**
 * Returns the locale's numeric date pattern, such as `dd/MM/yyyy`.
 *
 * The pattern is built from `formatToParts` of a fixed Gregorian
 * reference date. Day, month, and year parts become `dd`, `MM`, and
 * `yyyy`. Other parts are copied as separators, including suffixes such
 * as the Bulgarian `г.`. The day and month are always two digits in the
 * pattern. The pattern is the one `Intl` writes in the Gregorian
 * calendar, so `th-TH` is `dd/MM/yyyy` and not the Buddhist year. An
 * unusable locale gives `undefined`.
 *
 * @example
 * getLocaleDatePattern({ locale: "en-US" }); // "MM/dd/yyyy"
 * getLocaleDatePattern({ locale: "en-GB" }); // "dd/MM/yyyy"
 * getLocaleDatePattern({ locale: "th-TH" }); // "dd/MM/yyyy"
 * @see {@link parseLocaleDate} Parses a date written with this pattern.
 * @see {@link matchesDatePattern} Reports whether text fits a pattern.
 * @see {@link getMonthNames} Lists the locale's month names.
 */
export function getLocaleDatePattern(
    getLocaleDatePatternArguments: GetLocaleDatePatternArgumentsType = {},
): string | undefined {
    const format = readNumericDateFormat(getLocaleDatePatternArguments.locale);
    if (format === undefined) return undefined;

    let pattern = "";
    for (const part of format.parts) {
        if (part.type === "day") {
            pattern += "dd";
        } else if (part.type === "month") {
            pattern += "MM";
        } else if (part.type === "year") {
            pattern += "yyyy";
        } else {
            pattern += part.value;
        }
    }

    return pattern;
}
