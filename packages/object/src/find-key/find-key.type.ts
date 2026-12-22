/** The arguments of `findKey`. */
export type FindKeyArgumentsType<Source extends object> = {
    /** The object to search. */
    object: Source;
    /** Returns `true` for the entry to find. */
    predicate: (value: Source[keyof Source], key: string) => boolean;
};
