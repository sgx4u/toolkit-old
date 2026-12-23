import { forgetOnReject } from "../utils/forget.util.js";
import type { MemoizeArgumentsType, MemoizedType } from "./memoize.type.js";

/**
 * Returns a function that keeps its results, so that the same key runs once.
 *
 * `memoize(run)` is for a function of at most one argument, which is the key;
 * any further argument, such as the index `map` adds, is not passed on.
 * `memoize({ run, getKey })` takes a function of any number of arguments and
 * the key `getKey` gives. The key does not include `this`, so give a `getKey`
 * that reads it when one memoized method serves several objects. A call that
 * throws is not kept, and neither is a promise that rejects; calls made while
 * a promise is pending share it.
 *
 * Every result stays until `clear` or a delete from `cache`, so use it where
 * the keys are few.
 *
 * @throws {@link RangeError} When `getKey` is not given and `run` declares more than one parameter.
 * @example
 * const square = memoize((value: number) => value * value);
 * square(3) // 9
 * square.cache.has(3) // true
 *
 * const add = memoize({
 *     run: (first: number, second: number) => first + second,
 *     getKey: (first, second) => `${first},${second}`,
 * });
 * add(1, 2) // 3
 * @see {@link memoizeLatest} Keeps only the last call, so it cannot grow.
 * @see {@link once} Runs one time, whatever the arguments.
 */
export function memoize<This, Arguments extends [argument?: unknown], Result>(
    run: (this: This, ...arguments_: Arguments) => Result,
): MemoizedType<This, Arguments, Result, Arguments[0]>;
export function memoize<This, Arguments extends unknown[], Result, Key>(
    memoizeArguments: MemoizeArgumentsType<This, Arguments, Result, Key>,
): MemoizedType<This, Arguments, Result, Key>;
export function memoize<This, Arguments extends unknown[], Result, Key>(
    input:
        | ((this: This, ...arguments_: Arguments) => Result)
        | MemoizeArgumentsType<This, Arguments, Result, Key>,
): MemoizedType<This, Arguments, Result, Key> {
    const run = typeof input === "function" ? input : input.run;
    const getKey = typeof input === "function" ? undefined : input.getKey;
    if (getKey === undefined && run.length > 1) {
        throw new RangeError(
            `memoize: run.length must be at most 1 without getKey, received ${run.length}`,
        );
    }

    const cache = new Map<Key, Result>();

    function memoized(this: This, ...arguments_: Arguments): Result {
        // Without a `getKey` only the key is passed on, so no other argument
        // can change the result that is kept for it.
        const passed = (
            getKey === undefined ? arguments_.slice(0, 1) : arguments_
        ) as Arguments;
        const key =
            getKey === undefined
                ? (passed[0] as Key)
                : getKey.apply(this, passed);
        if (cache.has(key)) return cache.get(key) as Result;

        const kept: Result = forgetOnReject(run.apply(this, passed), () => {
            if (cache.get(key) === kept) cache.delete(key);
        });
        cache.set(key, kept);

        return kept;
    }

    return Object.assign(memoized, { cache, clear: () => cache.clear() });
}
