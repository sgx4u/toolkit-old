/** The arguments of `invertBy`. */
export type InvertByArgumentsType<Value> = {
    /** The object to invert. */
    object: Readonly<Record<string, Value>>;
    /**
     * Returns the group of a value.
     *
     * @defaultValue `String`
     */
    toKey?: (value: Value) => string;
};
