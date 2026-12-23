import { forgetOnReject } from "../utils/forget.util.js";
import type { OnceType } from "./once.type.js";

/**
 * Returns a function that runs on its first call only and gives that first
 * result ever after.
 *
 * Use it to set something up when it is first needed, such as a client or a
 * connection. Later arguments are not looked at. A call that throws is not
 * kept, and neither is a promise that rejects, so the next call runs again;
 * calls made while a promise is pending share it. A call that `run` makes to
 * the returned function before it has returned runs it again.
 *
 * @example
 * let count = 0;
 * const getId = once(() => ++count);
 * getId() // 1
 * getId() // 1
 * getId.reset();
 * getId() // 2
 * @see {@link memoize} Keeps one result for each argument.
 */
export function once<This, Arguments extends unknown[], Result>(
    run: (this: This, ...arguments_: Arguments) => Result,
): OnceType<This, Arguments, Result> {
    let kept: { result: Result } | undefined;

    function runOnce(this: This, ...arguments_: Arguments): Result {
        if (kept !== undefined) return kept.result;

        const result = run.apply(this, arguments_);
        const entry = {
            result: forgetOnReject(result, () => {
                if (kept === entry) kept = undefined;
            }),
        };
        kept = entry;

        return entry.result;
    }

    return Object.assign(runOnce, {
        reset: (): void => {
            kept = undefined;
        },
    });
}
