export type ParseCsvArgumentsType = {
    /** CSV text. */
    text: string;
    /**
     * The field separator. An empty text, or one with a quote or a line
     * break, is treated as `","`.
     *
     * @defaultValue `","`
     */
    delimiter?: string;
    /**
     * When `true`, the first row names the fields of each later row.
     *
     * @defaultValue false
     */
    header?: boolean;
};
