export type ParseCurrencyArgumentsType = {
    /** The amount as written, with or without a currency mark. */
    text: string;
    /**
     * The locale whose digits and separators are used.
     *
     * @defaultValue `"en"`
     */
    locale?: string;
};
