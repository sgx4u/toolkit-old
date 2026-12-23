export type MemoizeArgumentsType<
    This,
    Arguments extends unknown[],
    Result,
    Key,
> = {
    /** The function whose results are kept. It gets every argument. */
    run: (this: This, ...arguments_: Arguments) => Result;
    /**
     * Gives the key of a call, from all its arguments. Calls with the same key
     * share one result. Keys are compared as the keys of a `Map`, so two
     * objects with the same contents are two keys.
     */
    getKey: (this: This, ...arguments_: Arguments) => Key;
};

/** A function that keeps its results. */
export type MemoizedType<This, Arguments extends unknown[], Result, Key> = {
    /** Gives the kept result of the key, or runs and keeps it. */
    (this: This, ...arguments_: Arguments): Result;
    /** The kept results by key. Read it, or delete one to have it run again. */
    readonly cache: Map<Key, Result>;
    /** Forgets every result. */
    clear: () => void;
};
