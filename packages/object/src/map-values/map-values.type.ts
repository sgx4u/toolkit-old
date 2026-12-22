/** The arguments of `mapValues`. */
export type MapValuesArgumentsType<Source extends object, Result> = {
    /** The object to copy. */
    object: Source;
    /** Returns the new value of an entry. */
    mapper: (value: Source[keyof Source], key: string) => Result;
};
