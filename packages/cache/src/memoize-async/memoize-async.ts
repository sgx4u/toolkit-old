import type { SharedCallType } from "../types/shared-call.type.js";
import { createInFlight } from "../utils/in-flight.util.js";
import { createStore } from "../utils/store.util.js";
import type { MemoizeAsyncArgumentsType } from "./memoize-async.type.js";

/**
 * Returns a cached form of an async function: a result is kept by its key, and
 * calls that arrive while it loads share that one load.
 *
 * A rejection is not cached: everyone who waited gets the error, and the next
 * call tries again. `undefined` is a result like any other and is cached. The
 * `timeToLive` counts from when the result arrives. The limits and `onEvict` are
 * those of `createCache`. After `delete` or `clear`, a load that is still
 * running does not fill the cache.
 *
 * @throws {@link RangeError} For the same limits as `createCache`.
 * @example
 * const getUser = memoizeAsync({
 *     run: async (id: string) => ({ id, name: "Asha" }),
 *     timeToLive: 60_000,
 * });
 * await getUser("7") // { id: "7", name: "Asha" }
 * @see {@link shareInFlight} Shares running calls and keeps no result.
 * @see {@link createStaleWhileRevalidateCache} Answers with the old result while it loads the next.
 * @see {@link createCache} The cache it keeps results in.
 */
export function memoizeAsync<Input = void, Result = unknown>({
    run,
    getKey = (input) => input,
    ...cacheArguments
}: MemoizeAsyncArgumentsType<Input, Result>): SharedCallType<Input, Result> {
    const store = createStore<unknown, Result>("memoizeAsync", cacheArguments);
    const calls = createInFlight<Result>();

    /** Answers from the cache, or joins or starts the load of the key. */
    async function call(input: Input): Promise<Result> {
        const key = getKey(input);
        const cached = store.get(key);
        if (cached !== undefined || store.has(key)) return cached as Result;

        return calls.run({
            key,
            load: () => run(input),
            keep: (value) => store.set({ key, value }),
        });
    }

    return Object.assign(call, {
        delete(input: Input): boolean {
            const key = getKey(input);
            const wasRunning = calls.delete(key);
            return store.delete(key) || wasRunning;
        },
        clear(): void {
            calls.clear();
            store.clear();
        },
    });
}
