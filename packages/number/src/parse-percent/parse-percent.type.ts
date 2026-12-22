export type ParsePercentArgumentsType = {
    /** The percentage as written, with or without the percent sign. */
    text: string;
    /**
     * The locale whose digits, separators and percent sign are used.
     *
     * @defaultValue `"en"`
     */
    locale?: string;
};
