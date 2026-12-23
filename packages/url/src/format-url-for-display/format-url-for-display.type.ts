/** Arguments of `formatUrlForDisplay`. */
export type FormatUrlForDisplayArgumentsType = {
    /** A URL, a host or a relative reference. */
    url: string;
    /**
     * The most characters of the result, a positive integer. The host is never
     * cut, so a longer host gives a longer result.
     */
    maximumLength?: number;
};
