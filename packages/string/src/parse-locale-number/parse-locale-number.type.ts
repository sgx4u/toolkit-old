export type ParseLocaleNumberArgumentsType = {
    /** The number as written. */
    text: string;
    /**
     * The locale whose digits and separators are used. A malformed tag
     * falls back to locale-independent rules: ASCII digits, `,` groups,
     * a `.` decimal separator and a `-` minus sign.
     */
    locale: string;
};
