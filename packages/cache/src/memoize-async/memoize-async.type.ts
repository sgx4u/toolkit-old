import type { CreateCacheArgumentsType } from "../create-cache/create-cache.type.js";

export type MemoizeAsyncArgumentsType<Input, Result> = CreateCacheArgumentsType<
    unknown,
    Result
> & {
    /** The function to cache. It gets the input of the call that starts it. */
    run: (input: Input) => Result | PromiseLike<Result>;
    /**
     * The key of an input. Calls with the same key share one result, so it must
     * hold everything the result depends on. Without it the input is the key, so
     * two objects with equal fields are two keys.
     */
    getKey?: (input: Input) => unknown;
};
