import { isArgumentsObject } from "../utils/arguments.util.js";
import { isRealGregorianDay } from "../utils/gregorian.util.js";
import { dateFromWrittenWallTime } from "../utils/iso.util.js";
import { readLocale, readNumericDateFormat } from "../utils/locale.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { ParseLocaleDateArgumentsType } from "./parse-locale-date.type.js";

/**
 * Parses a numeric date written the way the locale writes it.
 *
 * The call takes the text itself or one arguments object. The order of
 * day, month, and year and the digits are the ones `Intl` writes for
 * `locale` in the Gregorian calendar, so the text `Intl` writes round
 * trips, including Arabic-Indic digits, direction marks, and suffixes
 * such as the Bulgarian `г.`. Separators may be `/`, `.`, `-`, or a
 * space. Day and month may be one or two digits. The year is exactly
 * four digits and must be `1000` through `9999`. Years 0 through 999
 * give `undefined`, whether written as `0044` or `44`. An impossible
 * day, text that does not match, an unusable locale, or an unusable zone
 * gives `undefined`. The result is midnight in `timeZone`, using
 * compatible disambiguation. A daylight-saving gap that skips midnight
 * moves forward to the first instant that exists. In `America/Santiago`,
 * September 8, 2024 is `2024-09-08T04:00:00.000Z`. A repeated midnight
 * keeps the earlier instant.
 * A date on a day the zone skipped whole, such as 2011-12-30 in
 * `Pacific/Apia`, gives `undefined`.
 *
 * @example
 * parseLocaleDate({
 *     value: "11/26/2026",
 *     locale: "en-US",
 *     timeZone: "UTC",
 * })?.toISOString(); // "2026-11-26T00:00:00.000Z"
 * parseLocaleDate({
 *     value: "26/11/2026",
 *     locale: "en-GB",
 *     timeZone: "UTC",
 * })?.toISOString(); // "2026-11-26T00:00:00.000Z"
 * parseLocaleDate({
 *     value: "11/26/2026",
 *     locale: "en-US",
 *     timeZone: "Asia/Kolkata",
 * })?.toISOString(); // "2026-11-25T18:30:00.000Z"
 * parseLocaleDate({
 *     value: "02/30/2026",
 *     locale: "en-US",
 *     timeZone: "UTC",
 * }); // undefined
 * @see {@link getLocaleDatePattern} Returns the pattern this parser follows.
 * @see {@link parseDateWithPattern} Parses an explicit pattern.
 * @see {@link parseIsoDate} Parses `YYYY-MM-DD`.
 */
export function parseLocaleDate(
    input: string | ParseLocaleDateArgumentsType,
): Date | undefined {
    const { value, timeZone, locale }: ParseLocaleDateArgumentsType =
        isArgumentsObject(input) ? input : { value: input };
    if (locale !== undefined && readLocale({ locale }) === undefined) {
        return undefined;
    }

    const zone = resolveTimeZone({ timeZone });
    if (zone === undefined) return undefined;

    const format = readNumericDateFormat(locale);
    if (format === undefined) return undefined;

    const digits = Array.from({ length: 10 }, (_, digit) =>
        new Intl.NumberFormat("en", {
            numberingSystem: format.numberingSystem,
        }).format(digit),
    );
    const text = normalize({ text: value, digits });
    const fields = readLocaleDateFields({ text, parts: format.parts, digits });
    if (fields === undefined) return undefined;

    const { year, month, day } = fields;
    if (year < 1000 || !isRealGregorianDay({ year, month, day })) {
        return undefined;
    }

    return dateFromWrittenWallTime({
        parts: {
            year,
            month,
            day,
            hour: 0,
            minute: 0,
            second: 0,
            millisecond: 0,
        },
        timeZone: zone,
        disambiguation: "compatible",
    });
}

/** Fields read from a locale numeric date. */
type LocaleDateFieldsType = {
    year: number;
    month: number;
    day: number;
};

/**
 * Reads day, month, and year from normalized text by walking the locale's
 * `Intl` parts.
 */
function readLocaleDateFields({
    text,
    parts,
    digits,
}: {
    text: string;
    parts: Intl.DateTimeFormatPart[];
    digits: readonly string[];
}): LocaleDateFieldsType | undefined {
    let index = skipSeparators(text, 0);
    let year: number | undefined;
    let month: number | undefined;
    let day: number | undefined;

    for (let partIndex = 0; partIndex < parts.length; partIndex += 1) {
        const part = parts[partIndex] as Intl.DateTimeFormatPart;
        const edge = partIndex === 0 || partIndex === parts.length - 1;
        if (
            part.type === "year" ||
            part.type === "month" ||
            part.type === "day"
        ) {
            const width = part.type === "year" ? 4 : 2;
            const minimum = part.type === "year" ? 4 : 1;
            const read = readDigits({ text, index, minimum, maximum: width });
            if (read === undefined) return undefined;

            if (part.type === "year") year = read.value;
            if (part.type === "month") month = read.value;
            if (part.type === "day") day = read.value;
            index = read.nextIndex;
            continue;
        }

        const literal = normalize({ text: part.value, digits }).trim();
        if (isSeparatorRun(literal)) {
            if (!edge) {
                const next = skipSeparators(text, index);
                if (next === index) return undefined;
                index = next;
            }
            continue;
        }

        if (edge) {
            const afterSeparators = skipSeparators(text, index);
            if (text.startsWith(literal, afterSeparators)) {
                index = afterSeparators + literal.length;
            }
            continue;
        }

        if (!text.startsWith(literal, index)) return undefined;
        index += literal.length;
    }

    index = skipSeparators(text, index);
    if (
        index !== text.length ||
        year === undefined ||
        month === undefined ||
        day === undefined
    ) {
        return undefined;
    }

    return { year, month, day };
}

/** Reads between `minimum` and `maximum` Latin digits. */
function readDigits({
    text,
    index,
    minimum,
    maximum,
}: {
    text: string;
    index: number;
    minimum: number;
    maximum: number;
}): { value: number; nextIndex: number } | undefined {
    let end = index;
    while (
        end < text.length &&
        end - index < maximum &&
        isLatinDigit(text[end])
    ) {
        end += 1;
    }
    if (end - index < minimum) return undefined;

    return { value: Number(text.slice(index, end)), nextIndex: end };
}

/** Skips `/`, `.`, `-`, and spaces. */
function skipSeparators(text: string, index: number): number {
    let cursor = index;
    while (cursor < text.length && isSeparator(text[cursor] as string)) {
        cursor += 1;
    }

    return cursor;
}

/** Whether `text` is empty or only separators. */
function isSeparatorRun(text: string): boolean {
    for (const character of text) {
        if (!isSeparator(character)) return false;
    }

    return true;
}

/** Whether `character` is a date separator this parser accepts. */
function isSeparator(character: string): boolean {
    return (
        character === "/" ||
        character === "." ||
        character === "-" ||
        character === " "
    );
}

/** Whether `character` is a Latin digit. */
function isLatinDigit(character: string | undefined): boolean {
    return character !== undefined && character >= "0" && character <= "9";
}

/**
 * Writes the digits of the locale as Latin digits, drops direction marks,
 * and turns every kind of space into a plain one.
 */
function normalize({
    text,
    digits,
}: {
    text: string;
    digits: readonly string[];
}): string {
    let result = "";
    let pendingSpace = false;
    for (const character of text) {
        if (
            character === "\u200E" ||
            character === "\u200F" ||
            character === "\u061C"
        ) {
            continue;
        }
        if (isSpace(character)) {
            pendingSpace = result.length > 0;
            continue;
        }
        if (pendingSpace) {
            result += " ";
            pendingSpace = false;
        }
        result += character;
    }

    digits.forEach((digit, value) => {
        result = result.replaceAll(digit, String(value));
    });

    return result;
}

/** Whether `character` is whitespace. */
function isSpace(character: string): boolean {
    return character.trim() === "";
}
