import { assertCount } from "../utils/count.util.js";
import type {
    CreateSemaphoreArgumentsType,
    SemaphoreType,
} from "./create-semaphore.type.js";

/**
 * Returns a lock that a fixed number of holders can have at the same time.
 *
 * Use it for a shared resource with a few places, such as five database
 * connections used from different parts of an app. Callers get a permit in the
 * order they asked. It works inside one process only.
 *
 * @throws {@link RangeError} When `permits` is not a positive integer or `Infinity`.
 * @throws As a rejection of `runExclusive` or `acquire`, the reason of `signal` or, from `runExclusive`, the error of `run`.
 * @example
 * const connections = createSemaphore({ permits: 5 });
 * await connections.runExclusive({ run: async () => "row" }) // "row"
 * @see {@link createMutex} Allows one holder.
 * @see {@link createLimiter} Queues whole tasks, and can also limit how many start in an interval.
 */
export function createSemaphore({
    permits,
}: CreateSemaphoreArgumentsType): SemaphoreType {
    assertCount({
        functionName: "createSemaphore",
        name: "permits",
        value: permits,
    });

    let available = permits;
    // A map keeps the order and drops an aborted caller in constant time.
    const waiting = new Map<() => void, AbortSignal | undefined>();

    /** Builds the function that gives one permit back, once. */
    function createRelease(): () => void {
        let isReleased = false;

        return () => {
            if (isReleased) return;

            isReleased = true;
            available += 1;
            for (const [next, signal] of waiting) {
                waiting.delete(next);
                // Its own listener, still to be called, rejects an aborted caller.
                if (signal?.aborted) continue;

                next();
                return;
            }
        };
    }

    /** Waits for a permit and resolves with the function that gives it back. */
    const acquire: SemaphoreType["acquire"] = ({ signal } = {}) =>
        new Promise((resolve, reject) => {
            if (signal?.aborted) {
                reject(signal.reason);
                return;
            }

            /** Hands the caller one permit. */
            const take = (): void => {
                signal?.removeEventListener("abort", leave);
                available -= 1;
                resolve(createRelease());
            };
            /** Takes an aborted caller out of the line. */
            const leave = (): void => {
                waiting.delete(take);
                reject(signal?.reason);
            };
            if (available > 0) {
                take();
                return;
            }

            waiting.set(take, signal);
            signal?.addEventListener("abort", leave, { once: true });
        });

    return {
        acquire,
        async runExclusive({ run, signal }) {
            const release = await acquire(
                signal === undefined ? {} : { signal },
            );
            try {
                return await run();
            } finally {
                release();
            }
        },
        isLocked: () => available === 0,
    };
}
