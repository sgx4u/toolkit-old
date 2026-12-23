/** The arguments of `invertBy`. */
export type InvertByArgumentsType<Source extends object> = {
    /** The object to invert. */
    object: Source;
    /**
     * Returns the group of a value.
     *
     * @defaultValue `String`
     */
    toKey?: (value: Source[keyof Source]) => string;
};
