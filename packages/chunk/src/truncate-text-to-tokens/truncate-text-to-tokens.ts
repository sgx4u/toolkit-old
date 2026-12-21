import { estimateTokenCount } from "../estimate-token-count/estimate-token-count.js";
import { findFittingStart } from "../utils/atoms.util.js";
import { assertMaxTokens } from "../utils/chunk-options.util.js";
import type {
    TextTruncationOmittedType,
    TruncateTextToTokensArgumentsType,
    TruncateTextToTokensResultType,
} from "./truncate-text-to-tokens.type.js";

/**
 * Shortens a text to a token limit by keeping its start and adding a note.
 *
 * A text that fits is returned unchanged. One that fits once the whitespace
 * at its end is removed is returned without that whitespace and without a
 * marker, because no text is left out. Otherwise the result keeps the start
 * of the text that fits together with the marker, cut at the largest natural
 * boundary: whole paragraphs first, then whole lines of the paragraph that
 * does not fit, then its whole sentences and whole words. A word is cut
 * between characters only when it is the first word of the text and does not
 * fit whole.
 * The result is the kept part without the whitespace at its end, a blank line
 * written as two line feeds, and the marker, or the marker alone when nothing
 * is kept, or the kept part alone when the marker is `""`. The input is not
 * mutated.
 *
 * @throws {@link RangeError} When `maxTokens` is not a positive integer.
 * @throws {@link RangeError} When `maxTokens` is below the token count of the marker alone.
 * @throws {@link RangeError} The engine's own error, when `locale` is not a language tag it accepts and a line has to be cut into sentences.
 * @decision A cut never lands inside a word, except in the first word of the text when it does not fit whole. Going down to characters after a kept word would end most results mid-word, wherever a few more characters happen to fit.
 * @decision The default marker is plain text in square brackets and its callback gets only the omitted token count, because a plain text has no blocks to count and no comment syntax.
 * @example
 * const countTokens = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
 * const text = "One two.\n\nThree four. Five six.";
 * truncateTextToTokens({ text, maxTokens: 5, countTokens, marker: () => "[cut]" }).text // "One two.\n\nThree four.\n\n[cut]"
 * truncateTextToTokens({ text, maxTokens: 4, countTokens, marker: () => "[cut]" }).text // "One two.\n\nThree\n\n[cut]"
 * truncateTextToTokens({ text, maxTokens: 6, countTokens }).truncated // false
 * @see {@link truncateMarkdownToTokens} Shortens a Markdown document and keeps its blocks whole.
 * @see {@link truncateMessagesToTokens} Fits a chat history to a token limit.
 * @see {@link truncateJsonToTokens} Shortens a JSON value to valid JSON text.
 * @see {@link chunkText} Splits a text into chunks instead of cutting it.
 * @see {@link estimateTokenCount} The token counter used when `countTokens` is not passed.
 */
export function truncateTextToTokens({
    text,
    maxTokens,
    countTokens = estimateTokenCount,
    locale = "en",
    marker = writeDefaultMarker,
}: TruncateTextToTokensArgumentsType): TruncateTextToTokensResultType {
    assertMaxTokens("truncateTextToTokens", maxTokens);
    const totalTokens = countTokens(text);
    if (totalTokens <= maxTokens) {
        return { text, truncated: false, tokenCount: totalTokens };
    }

    const trimmed = text.trimEnd();
    const trimmedTokens = countTokens(trimmed);
    if (trimmedTokens <= maxTokens) {
        return { text: trimmed, truncated: true, tokenCount: trimmedTokens };
    }

    const build = (keptEnd: number): string => {
        const kept = text.slice(0, keptEnd).trimEnd();
        const note = marker({ tokens: totalTokens - countTokens(kept) });

        return kept !== "" && note !== "" ? `${kept}\n\n${note}` : kept + note;
    };

    if (countTokens(build(0)) > maxTokens) {
        throw new RangeError(
            `truncateTextToTokens: maxTokens must be at least the token count of the marker, received ${maxTokens}`,
        );
    }

    const result = build(
        findFittingStart({
            text,
            locale,
            // A start that leaves only whitespace out is the whole text, which
            // was tried without a marker and did not fit.
            fits: (end) =>
                text.slice(end).trim() !== "" &&
                countTokens(build(end)) <= maxTokens,
        }),
    );

    return { text: result, truncated: true, tokenCount: countTokens(result) };
}

/** Writes the default note: the omitted token count in square brackets. */
function writeDefaultMarker(omitted: TextTruncationOmittedType): string {
    return `[truncated: ~${omitted.tokens} tokens omitted]`;
}
