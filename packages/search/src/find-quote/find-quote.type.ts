export type FindQuoteArgumentsType = {
    /** The passage to look for. */
    quote: string;
    /** The source text to look in. */
    text: string;
};

/** Where a quote is in the source, as a half-open span of UTF-16 code units. */
export type QuoteRangeType = {
    /** Index of the first code unit of the passage. */
    start: number;
    /** Index after the last code unit of the passage. */
    end: number;
};
