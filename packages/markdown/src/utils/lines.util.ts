/**
 * Splits text into lines that keep their own break, so joining them gives
 * the text back.
 *
 * A line break is `\n`, `\r\n` or `\r`. A break at the end adds no empty
 * line, and an empty string has no line.
 *
 * @example
 * splitLinesKeepingBreaks("a\nb\r\n") // ["a\n", "b\r\n"]
 */
export function splitLinesKeepingBreaks(text: string): string[] {
    return text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+/gu) ?? [];
}
