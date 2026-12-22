/** The arguments of `mapEntries`. */
export type MapEntriesArgumentsType<Source extends object, Result> = {
    /** The object to copy. */
    object: Source;
    /** Returns the new key and value of an entry, or `undefined` to drop it. */
    mapper: (
        value: Source[keyof Source],
        key: string,
    ) => readonly [string, Result] | undefined;
};
