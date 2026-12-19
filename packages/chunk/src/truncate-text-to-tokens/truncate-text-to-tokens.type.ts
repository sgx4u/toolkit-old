import type { CountTokensType } from "../types/chunk.type.js";

/** What `truncateTextToTokens` left out. */
export type TextTruncationOmittedType = {
    /** About how many tokens were left out: the text's token count minus the kept part's. */
    tokens: number;
};

/** The arguments of `truncateTextToTokens`. */
export type TruncateTextToTokensArgumentsType = {
    /** The text to shorten. */
    text: string;
    /**
     * The most tokens the result may hold, the marker included. A positive
     * integer.
     */
    maxTokens: number;
    /**
     * Counts the tokens of a text. Pass the tokenizer of your model for exact
     * sizes.
     *
     * @defaultValue estimateTokenCount
     */
    countTokens?: CountTokensType;
    /**
     * A language tag such as `"en"` or `"ja"`, used to find sentences, words
     * and characters.
     *
     * @defaultValue "en"
     */
    locale?: string;
    /**
     * Builds the note added after a shortened text. Return `""` to add
     * nothing.
     *
     * @defaultValue A note such as `[truncated: ~120 tokens omitted]`
     */
    marker?: (omitted: TextTruncationOmittedType) => string;
};

/** The result of `truncateTextToTokens`. */
export type TruncateTextToTokensResultType = {
    /** The kept start of the text, then the marker when part of the text was left out. */
    text: string;
    /** `false` when `text` is the input unchanged. */
    truncated: boolean;
    /** `countTokens(text)` of the result. Never more than `maxTokens`. */
    tokenCount: number;
};
