import type { LocaleType } from "../types/locale.type.js";

/** One keyword and how often it appears. */
export type KeywordCountType = {
    /** How many times `keyword` appears. */
    count: number;
    /** The keyword, in the case of its first appearance. */
    keyword: string;
};

/** A bare string uses every remaining word and the English stop list. */
export type ExtractKeywordsArgumentsType = {
    /** The text whose keywords are counted. */
    text: string;
    /**
     * The most keywords to return. A value of `0` after clamping returns
     * `[]`. An omitted limit returns every keyword.
     */
    limit?: number;
    /**
     * Language of the stop-word list. A tag `Intl` refuses uses English.
     * An unknown language removes nothing.
     *
     * @defaultValue `"en"`
     */
    locale?: LocaleType;
};
