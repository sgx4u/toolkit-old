/** The arguments of `createCsvParseStream`. */
export type CreateCsvParseStreamArgumentsType = {
    /**
     * The field separator. An empty text, or one with a quote or a line
     * break, is treated as `","`.
     *
     * @defaultValue `","`
     */
    delimiter?: string;
    /**
     * When `true`, the first row names the fields and each later row comes
     * out as a record.
     *
     * @defaultValue false
     */
    header?: boolean;
};
