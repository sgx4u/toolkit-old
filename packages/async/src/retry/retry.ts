import { getBackoffDelay } from "../get-backoff-delay/get-backoff-delay.js";
import { runUntilAbort } from "../utils/abort.util.js";
import { assertCount } from "../utils/count.util.js";
import { toDelay } from "../utils/delay.util.js";
import { wait } from "../utils/wait.util.js";
import type { RetryArgumentsType } from "./retry.type.js";

const attemptLimit = 1000;

/**
 * Calls `run` until it resolves, waiting longer after each failure.
 *
 * `run` is called at most `maximumAttempts` times. The wait between attempts
 * is {@link getBackoffDelay}, or what `getDelay` returns. When the attempts
 * run out, or `shouldRetry` says no, the call rejects with the last error of
 * `run`, unchanged. An abort of `signal` rejects with its reason at once,
 * also while `run` is working, and no further attempt starts.
 *
 * @returns A promise of the first value `run` resolves to.
 * @throws As a rejection, the last error of `run`, the reason of `signal`, what a callback of yours throws, or a `RangeError` when `maximumAttempts` is not a positive integer or `Infinity`.
 * @example
 * await retry({ run: async ({ attempt }) => attempt }) // 1
 * await retry({
 *     run: async ({ attempt }) => {
 *         if (attempt < 3) throw new Error("busy");
 *         return "done";
 *     },
 *     baseDelay: 10,
 * }) // "done"
 * @see {@link getBackoffDelay} The delay between attempts.
 * @see {@link poll} Asks again until a result is ready.
 * @see {@link withTimeout} Puts a time limit on one attempt.
 */
export async function retry<Value>({
    run,
    maximumAttempts = 3,
    shouldRetry,
    getDelay,
    onRetry,
    signal,
    ...backoff
}: RetryArgumentsType<Value>): Promise<Value> {
    assertCount({
        functionName: "retry",
        name: "maximumAttempts",
        value: maximumAttempts,
    });

    const attempts = Math.min(maximumAttempts, attemptLimit);

    for (let attempt = 1; ; attempt += 1) {
        signal?.throwIfAborted();
        try {
            return await runUntilAbort(() => run({ attempt, signal }), signal);
        } catch (error) {
            signal?.throwIfAborted();
            if (attempt >= attempts) throw error;
            if (shouldRetry !== undefined) {
                const isWorthIt = await runUntilAbort(
                    async () => shouldRetry(error, attempt),
                    signal,
                );
                signal?.throwIfAborted();
                if (!isWorthIt) throw error;
            }

            const delay = toDelay(
                getDelay?.(error, attempt) ??
                    getBackoffDelay({ ...backoff, attempt }),
            );
            onRetry?.({ error, attempt, delay });
            if (delay > 0) await wait(delay, signal);
        }
    }
}
