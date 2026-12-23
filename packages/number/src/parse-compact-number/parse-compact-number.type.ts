export type ParseCompactNumberArgumentsType = {
    /** The number as written, such as `1.2K` or `2.5 lakh`. */
    text: string;
    /**
     * The locale whose digits, separators and compact suffixes are used. A
     * malformed tag falls back to ASCII digits, a `.` decimal separator and the
     * English suffixes.
     *
     * @defaultValue `"en"`
     */
    locale?: string;
};
