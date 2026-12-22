import { pluralForm, singularForm } from "./inflection.util.js";

/**
 * Formats `count` and appends the matching English noun.
 *
 * The noun is singular when the formatted count reads as `1`. The noun
 * forms follow `pluralize`.
 *
 * @example
 * formatEnglishCount({ text: "apple", count: 2, locale: ["en"] }) // "2 apples"
 */
export function formatEnglishCount({
    text,
    count,
    locale,
}: {
    text: string;
    count: number;
    locale: string[];
}): string {
    const format = createNumberFormat(locale);
    const formatted = format(count === 0 ? 0 : count);
    if (text.length === 0) return formatted;

    const noun =
        formatted === format(1) ? singularForm(text) : pluralForm(text);
    return `${formatted} ${noun}`;
}

/**
 * English ordinal suffix for an integer, including the number.
 *
 * @example
 * englishOrdinal(1) // "1st"
 */
export function englishOrdinal(count: number): string {
    const absolute = Math.abs(count);
    const lastTwo = absolute % 100;
    const last = absolute % 10;
    let suffix = "th";
    if (lastTwo < 11 || lastTwo > 13) {
        if (last === 1) {
            suffix = "st";
        } else if (last === 2) {
            suffix = "nd";
        } else if (last === 3) {
            suffix = "rd";
        }
    }

    return `${count}${suffix}`;
}

/**
 * A formatter for `locale`, or a fallback that writes the number as
 * English digits when `Intl` refuses the tag.
 */
function createNumberFormat(locale: string[]): (value: number) => string {
    try {
        const format = new Intl.NumberFormat(locale);
        return (value) => format.format(value);
    } catch {
        return (value) => String(value === 0 ? 0 : value);
    }
}
