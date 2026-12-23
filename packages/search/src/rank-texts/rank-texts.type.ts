import type { LocaleType } from "@sgx4u/string-toolkit";

/** One text that shares a word with the query. */
export type RankedTextType = {
    /** Index of the text in `texts`. */
    index: number;
    /** Okapi BM25 score. Higher is a better match. */
    score: number;
};

export type RankTextsArgumentsType = {
    /** Texts to rank, in the order that breaks ties. */
    texts: readonly string[];
    /** The query, split into words the same way as each text. */
    query: string;
    /**
     * How many matches to return. When omitted, every match is returned.
     * A fraction is cut to a whole number, and a negative number or `NaN`
     * counts as `0`, which returns an empty array.
     */
    limit?: number;
    /**
     * Locale passed to `Intl.Segmenter`. A tag `Intl` refuses is ignored.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
    /**
     * Ignore Latin diacritics, so `e` matches `é`.
     *
     * @defaultValue true
     */
    ignoreDiacritics?: boolean;
};
