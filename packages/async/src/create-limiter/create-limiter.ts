import { assertCount, assertInterval } from "../utils/count.util.js";
import { toDelay } from "../utils/delay.util.js";
import type {
    CreateLimiterArgumentsType,
    LimiterArgumentsType,
    LimiterType,
} from "./create-limiter.type.js";

/** A task in the line. */
type WaitingTaskType = {
    signal: AbortSignal | undefined;
    start: () => void;
};

/**
 * Returns a queue that limits how many tasks run at once and how often one
 * starts.
 *
 * Call the returned function with `{ run }` for each task. Tasks start in the
 * order they were added, at most `concurrency` at a time and at most `limit`
 * within any `interval` milliseconds. The promise of a task settles as its
 * `run` does. An abort of its `signal` removes a task that still waits; a
 * task that already started is not stopped.
 *
 * @returns The function that queues a task.
 * @throws {@link RangeError} When `concurrency` or `limit` is not a positive integer or `Infinity`, or when `interval` is not above 0.
 * @throws As a rejection of a task, the error of its `run` or the reason of its `signal`.
 * @example
 * const limiter = createLimiter({ concurrency: 2 });
 * await Promise.all([1, 2, 3].map((id) => limiter({ run: async () => id })))
 * // [1, 2, 3]
 * @see {@link createQueue} Has priorities, and can be paused, cleared and waited for.
 * @see {@link createRateLimiter} Answers at once whether a key is within a limit, and queues nothing.
 */
export function createLimiter({
    concurrency = Number.POSITIVE_INFINITY,
    limit = Number.POSITIVE_INFINITY,
    interval = 1000,
}: CreateLimiterArgumentsType = {}): LimiterType {
    assertCount({
        functionName: "createLimiter",
        name: "concurrency",
        value: concurrency,
    });
    assertCount({ functionName: "createLimiter", name: "limit", value: limit });
    assertInterval({ functionName: "createLimiter", value: interval });

    // A set keeps the order and drops an aborted task in constant time.
    const waiting = new Set<WaitingTaskType>();
    const starts: number[] = [];
    let active = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    /** Starts every waiting task the limits allow, or sets a wake-up timer. */
    function pump(): void {
        clearTimeout(timer);
        const now = performance.now();
        while (starts.length > 0 && starts[0]! <= now - interval)
            starts.shift();

        for (const task of waiting) {
            if (active >= concurrency) return;
            if (starts.length >= limit) {
                // A wait longer than a timer takes ends early, and starts again.
                timer = setTimeout(
                    pump,
                    toDelay(Math.ceil(starts[0]! + interval - now)),
                );
                return;
            }
            waiting.delete(task);
            // Its own listener, still to be called, rejects an aborted task.
            if (task.signal?.aborted) continue;

            if (limit !== Number.POSITIVE_INFINITY) starts.push(now);
            active += 1;
            task.start();
        }
    }

    return function limiter<Value>({
        run,
        signal,
    }: LimiterArgumentsType<Value>): Promise<Value> {
        return new Promise<Value>((resolve, reject) => {
            if (signal?.aborted) {
                reject(signal.reason);
                return;
            }

            const task: WaitingTaskType = {
                signal,
                start: () => {
                    signal?.removeEventListener("abort", drop);
                    // `run` is called in a later microtask, so it cannot reenter.
                    const result = Promise.resolve().then(run);
                    resolve(
                        result.finally(() => {
                            active -= 1;
                            pump();
                        }),
                    );
                },
            };
            signal?.addEventListener("abort", drop, { once: true });
            waiting.add(task);
            pump();

            /** Takes the task out of the line and rejects it. */
            function drop(): void {
                waiting.delete(task);
                reject(signal?.reason);
                pump();
            }
        });
    };
}
