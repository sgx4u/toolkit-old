import type { LocaleType } from "@sgx4u/string-toolkit";

/** A bare string returns every phrase and uses the English stop list. */
export type ExtractKeyPhrasesArgumentsType = {
    /** The text whose key phrases are listed. */
    text: string;
    /**
     * The most phrases to return. A value of `0` after clamping returns `[]`.
     * An omitted limit returns every phrase.
     */
    limit?: number;
    /**
     * Language of the stop-word list. A tag `Intl` refuses uses English. A
     * language without a list splits on punctuation and line breaks only.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
};

/** One key phrase and its weight. */
export type KeyPhraseType = {
    /** The phrase, as it first appears in the text. */
    phrase: string;
    /** A larger number is a stronger phrase. It only compares one call. */
    score: number;
};
