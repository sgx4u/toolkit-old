import { getSegmenter } from "./segmenter.util.js";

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
    for (const segment of getSegmenter("sentence", locale).segment(text)) {
        const trimmed = segment.segment.trim();
        if (trimmed.length > 0) sentences.push(trimmed);
    }

    return sentences;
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
