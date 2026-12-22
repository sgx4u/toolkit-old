import type { CountTokensType } from "../types/chunk.type.js";

/** A value `JSON.stringify` can write, and that `chunkJson` can split. */
export type JsonValueType =
    | string
    | number
    | boolean
    | null
    | JsonValueType[]
    | { [key: string]: JsonValueType };

export type ChunkJsonArgumentsType = {
    /** The JSON value to split. */
    value: JsonValueType;
    /**
     * The most tokens one chunk may hold. A positive integer.
     *
     * @defaultValue 800
     */
    maxTokens?: number;
    /**
     * Counts the tokens of a text. Pass the tokenizer of your model for exact
     * sizes.
     *
     * @defaultValue `estimateTokenCount` of `@sgx4u/token-toolkit`
     */
    countTokens?: CountTokensType;
    /**
     * A language tag such as `"en"` or `"ja"`, used when a string has to be
     * cut into characters.
     *
     * @defaultValue "en"
     */
    locale?: string;
};
