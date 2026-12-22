/** The arguments of `stringifyJson`. */
export type StringifyJsonArgumentsType = {
    /** The value to write. */
    value: unknown;
    /**
     * Indentation, as `JSON.stringify` takes it: a number of spaces or a string.
     *
     * @defaultValue no white space
     */
    space?: number | string;
    /**
     * Writes every object's keys in sorted order.
     *
     * @defaultValue false
     */
    sortKeys?: boolean;
};
