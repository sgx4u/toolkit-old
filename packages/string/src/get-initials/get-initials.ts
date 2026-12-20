import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import { readLocale, toUpperCaseIn } from "../utils/locale.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetInitialsArgumentsType } from "./get-initials.type.js";

const dashExpression = /^\p{Pd}$/u;
const punctuationExpression = /^\p{P}$/u;

/**
 * Returns the first grapheme of each word, sliced to `maximumLength`.
 *
 * The call takes the text itself or one arguments object. Words are split
 * on whitespace and dashes only, so `McDonald` and `O'Brien` give one
 * initial each; punctuation that opens a word, such as a quote or a
 * bracket, is skipped. The default keeps two initials. An empty string
 * returns `""`. Nothing throws and no input is mutated.
 *
 * @example
 * getInitials("Mary Jane Watson") // "MJ"
 * getInitials({ text: "Mary Jane Watson", maximumLength: 3 }) // "MJW"
 * getInitials({ text: "istanbul", locale: "tr" }) // "İ"
 * @see {@link splitWords} Splits text on case and punctuation boundaries.
 * @see {@link capitalize} Upper-cases the first grapheme of a string.
 */
export function getInitials(input: string | GetInitialsArgumentsType): string {
    const {
        text,
        maximumLength = 2,
        locale,
    } = readTextArguments<GetInitialsArgumentsType>(input);
    const locales = readLocale(locale);
    const limit = toCount(maximumLength);
    const initials: string[] = [];

    for (const word of splitNameWords(text)) {
        if (initials.length >= limit) break;
        for (const first of splitIntoUnits(word)) {
            initials.push(first);
            break;
        }
    }

    return toUpperCaseIn(initials.join(""), locales);
}

/** Splits a name on whitespace and dashes, skipping leading punctuation. */
function splitNameWords(text: string): string[] {
    const words: string[] = [];
    let current = "";

    for (const grapheme of splitIntoUnits(text)) {
        if (isNameSeparator(grapheme)) {
            const word = stripLeadingPunctuation(current);
            if (word !== "") words.push(word);
            current = "";
            continue;
        }

        current += grapheme;
    }

    const last = stripLeadingPunctuation(current);
    if (last !== "") words.push(last);

    return words;
}

/** Whether the grapheme separates name parts. */
function isNameSeparator(grapheme: string): boolean {
    return grapheme.trim() === "" || dashExpression.test(grapheme);
}

/** Drops punctuation that opens a word, such as a quote or a bracket. */
function stripLeadingPunctuation(word: string): string {
    const graphemes = splitIntoUnits(word);
    let start = 0;
    while (
        start < graphemes.length &&
        punctuationExpression.test(graphemes[start] as string)
    ) {
        start += 1;
    }

    return graphemes.slice(start).join("");
}
