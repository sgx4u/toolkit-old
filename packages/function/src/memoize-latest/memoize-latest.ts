import { forgetOnReject } from "../utils/forget.util.js";
import type { MemoizeLatestArgumentsType } from "./memoize-latest.type.js";

/** The last call that returned. */
type LatestCallType<This, Arguments, Result> = {
    context: This;
    arguments_: Arguments;
    result: Result;
};

/**
 * Returns a function that keeps the last call only: the same arguments give the
 * same result again.
 *
 * Use it for a value worked out from large lists or objects, such as a
 * filtered list: nothing is built from the arguments and nothing piles up.
 * `memoizeLatest(run)` is the same as `memoizeLatest({ run })`. Calls are the
 * same when they have as many arguments, each one is equal, and `this` is the
 * same object. An object that was changed in place is still the same object. A
 * call that throws is not kept, and neither is a promise that rejects.
 *
 * @example
 * const getEven = memoizeLatest((list: number[]) =>
 *     list.filter((item) => item % 2 === 0),
 * );
 * const list = [1, 2, 3];
 * getEven(list) // [2]
 * getEven(list) === getEven(list) // true
 * @see {@link memoize} Keeps one result for each key.
 */
export function memoizeLatest<This, Arguments extends unknown[], Result>(
    run: (this: This, ...arguments_: Arguments) => Result,
): (this: This, ...arguments_: Arguments) => Result;
export function memoizeLatest<This, Arguments extends unknown[], Result>(
    memoizeLatestArguments: MemoizeLatestArgumentsType<This, Arguments, Result>,
): (this: This, ...arguments_: Arguments) => Result;
export function memoizeLatest<This, Arguments extends unknown[], Result>(
    input:
        | ((this: This, ...arguments_: Arguments) => Result)
        | MemoizeLatestArgumentsType<This, Arguments, Result>,
): (this: This, ...arguments_: Arguments) => Result {
    const {
        run,
        isEqual = Object.is,
    }: MemoizeLatestArgumentsType<This, Arguments, Result> =
        typeof input === "function" ? { run: input } : input;
    let latest: LatestCallType<This, Arguments, Result> | undefined;

    return function memoized(this: This, ...arguments_: Arguments): Result {
        if (
            latest !== undefined &&
            latest.context === this &&
            latest.arguments_.length === arguments_.length &&
            latest.arguments_.every((previous, place) =>
                isEqual(previous, arguments_[place]),
            )
        ) {
            return latest.result;
        }

        const entry = {
            context: this,
            arguments_,
            result: forgetOnReject(run.apply(this, arguments_), () => {
                if (latest === entry) latest = undefined;
            }),
        };
        latest = entry;

        return entry.result;
    };
}
