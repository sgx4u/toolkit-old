import {
    sentenceAbbreviations,
    type SentenceAbbreviationsType,
} from "../data/sentence-abbreviations.data.js";
import { getSegmenter } from "./segmenter.util.js";

// The word before the last period of a segment that goes on in the same line.
const lastWordExpression =
    /(?:^|[\s([{"'“‘«])([\p{L}\p{M}]+(?:\.[\p{L}\p{M}]+)*)\.[^\S\n\r\u2028\u2029]*$/u;
const firstWordExpression = /^[\p{L}\p{M}\p{Nd}]+/u;
// One capital other than `I`, or short letters with periods between them.
const initialsExpression = /^(?:(?!I$)\p{Lu}|\p{L}{1,2}(?:\.\p{L}{1,2})+)$/u;

/**
 * Splits text into sentences with `Intl.Segmenter` and trims each one.
 *
 * Empty segments are dropped. Without a locale the segmenter uses `"en"`.
 *
 * @example
 * splitSentenceTexts("Hello. World.") // ["Hello.", "World."]
 */
export function splitSentenceTexts(
    text: string,
    locale: string[] | undefined,
): string[] {
    const sentences: string[] = [];
    for (const segment of splitSentenceSegments(text, locale)) {
        const trimmed = segment.trim();
        if (trimmed.length > 0) sentences.push(trimmed);
    }

    return sentences;
}

/**
 * Splits text into sentences that join back to the text.
 *
 * A break of the segmenter right after an abbreviation, such as `Dr.`, an
 * initial or `U.S.`, is taken back. It stays when a line ends there, and,
 * for all but titles, when a word that often opens a sentence follows.
 *
 * @example
 * splitSentenceSegments("Dr. Ada came. Hi.", undefined) // ["Dr. Ada came. ", "Hi."]
 */
export function splitSentenceSegments(
    text: string,
    locale: string[] | undefined,
): string[] {
    const language = (locale?.[0] ?? "en").split("-", 1)[0]!.toLowerCase();
    const abbreviations = sentenceAbbreviations[language];
    const sentences: string[] = [];
    let previous: string | undefined;
    let current = "";
    for (const { segment } of getSegmenter("sentence", locale).segment(text)) {
        if (
            previous !== undefined &&
            !isBrokenByAbbreviation(previous, segment, abbreviations)
        ) {
            sentences.push(current);
            current = "";
        }

        current += segment;
        previous = segment;
    }
    if (current.length > 0) sentences.push(current);

    return sentences;
}

/** Whether the break between `before` and `after` is inside a sentence. */
function isBrokenByAbbreviation(
    before: string,
    after: string,
    abbreviations: SentenceAbbreviationsType | undefined,
): boolean {
    const word = lastWordExpression.exec(before.slice(-24))?.[1];
    if (word === undefined) return false;
    if (abbreviations?.titles.includes(word) === true) return true;

    const next = firstWordExpression.exec(after.slice(0, 24))?.[0] ?? "";
    if (abbreviations?.beforeNumbers.includes(word) === true) {
        if (/^\p{Nd}/u.test(next)) return true;
    }
    if (abbreviations?.openers.includes(next) === true) return false;

    return (
        initialsExpression.test(word) ||
        abbreviations?.others.includes(word) === true
    );
}

/**
 * Counts the words of prose with `Intl.Segmenter`.
 *
 * A word is a segment the segmenter marks as word-like, so `don't`,
 * `iPhone`, `3.5`, and `1,000` are one word each, punctuation and emoji
 * are not words, and Chinese, Japanese, and Thai text is split by the
 * segmenter's dictionary.
 *
 * @example
 * countProseWords("foo bar") // 2
 */
export function countProseWords(
    text: string,
    locale: string[] | undefined,
): number {
    let count = 0;
    for (const segment of getSegmenter("word", locale).segment(text)) {
        if (segment.isWordLike === true) count += 1;
    }

    return count;
}
