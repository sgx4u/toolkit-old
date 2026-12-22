import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetExcerptArgumentsType } from "./get-excerpt.type.js";

/**
 * Shortens `text` at the end and appends an omission.
 *
 * The call takes the bare text or one arguments object. Length is counted
 * in graphemes. The default maximum is 140 and the default omission is
 * `…`. When `breakOnWord` is true and the cut would land inside a word,
 * the cut moves back to the previous whitespace. A value that already fits
 * is returned unchanged, with no omission. `NaN` and a negative length are
 * `0`, and a fraction is cut to a whole number. Nothing throws and no
 * input is mutated.
 *
 * @example
 * getExcerpt("Hi") // "Hi"
 * getExcerpt({ text: "The quick brown fox", maximumLength: 12 }) // "The quick…"
 * getExcerpt({ text: "hello world", maximumLength: 8 }) // "hello…"
 * @see {@link truncate} Shortens text to a unit length.
 */
export function getExcerpt(input: string | GetExcerptArgumentsType): string {
    const {
        text,
        maximumLength = 140,
        breakOnWord = true,
        omission = "\u2026",
    } = readTextArguments<GetExcerptArgumentsType>(input);

    return excerptText(text, toCount(maximumLength), breakOnWord, omission);
}

/** Cuts `text` to `maximumLength` graphemes. */
function excerptText(
    text: string,
    maximumLength: number,
    breakOnWord: boolean,
    omission: string,
): string {
    const units = splitIntoUnits(text, "grapheme");
    if (units.length <= maximumLength) return text;

    const omissionUnits = splitIntoUnits(omission, "grapheme");
    const budget = maximumLength - omissionUnits.length;
    if (budget <= 0) {
        return omissionUnits.slice(0, maximumLength).join("");
    }

    let cut = units.slice(0, budget).join("");
    const next = units[budget] as string;
    const endsInsideWord =
        next.length > 0 && !isWhitespace(next) && !endsWithWhitespace(cut);
    if (breakOnWord && endsInsideWord) {
        const wholeWords = retreatToWord(cut);
        if (wholeWords.length > 0) cut = wholeWords;
    } else if (breakOnWord) {
        cut = trimEndWhitespace(cut);
    }

    return cut + omission;
}

/** Whether `text` is a single whitespace grapheme or starts with one. */
function isWhitespace(text: string): boolean {
    return /^\s/u.test(text);
}

/** Whether `text` ends with whitespace. */
function endsWithWhitespace(text: string): boolean {
    return /\s/u.test(text.charAt(text.length - 1));
}

/** Moves `cut` back to the previous whitespace and trims the end. */
function retreatToWord(cut: string): string {
    let wordStart = cut.length;
    while (wordStart > 0 && !/\s/u.test(cut.charAt(wordStart - 1))) {
        wordStart -= 1;
    }

    return trimEndWhitespace(cut.slice(0, wordStart));
}

/** Drops trailing whitespace without a backtracking regular expression. */
function trimEndWhitespace(text: string): string {
    let end = text.length;
    while (end > 0 && /\s/u.test(text.charAt(end - 1))) {
        end -= 1;
    }

    return text.slice(0, end);
}
