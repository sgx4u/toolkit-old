/** Arguments of {@link pluralize}. */
export type PluralizeArgumentsType = {
    /** An English noun. */
    text: string;
    /**
     * How many things the noun names.
     *
     * `1` returns the singular form. Every other count returns the plural
     * form, including `0`. A negative number, `NaN` or a fraction is
     * clamped the way a count is, so `1.9` is `1` and `-1` is `0`.
     *
     * @defaultValue 2
     */
    count?: number;
};
