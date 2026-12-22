import { toMaximum } from "../utils/count.util.js";
import type {
    CreateSemaphoreArgumentsType,
    SemaphoreType,
} from "./create-semaphore.type.js";

/**
 * Returns a lock that a fixed number of holders can have at the same time.
 *
 * Use it for a shared resource with a few places, such as five database
 * connections used from different parts of an app. Callers get a permit in the
 * order they asked. It works inside one process only. A `permits` below 1, or
 * `NaN`, is `1`.
 *
 * @example
 * const connections = createSemaphore({ permits: 5 });
 * await connections.runExclusive({ run: async () => "row" }) // "row"
 * @see {@link createMutex} Allows one holder.
 * @see {@link createLimiter} Queues whole tasks, and can also limit how many start in an interval.
 */
export function createSemaphore({
    permits,
}: CreateSemaphoreArgumentsType): SemaphoreType {
    let available = toMaximum(permits);
    // A set keeps the order and drops an aborted caller in constant time.
    const waiting = new Set<() => void>();

    /** Builds the function that gives one permit back, once. */
    function createRelease(): () => void {
        let isReleased = false;

        return () => {
            if (isReleased) return;

            isReleased = true;
            available += 1;
            for (const next of waiting) {
                waiting.delete(next);
                next();
                return;
            }
        };
    }

    const acquire: SemaphoreType["acquire"] = ({ signal } = {}) =>
        new Promise((resolve, reject) => {
            if (signal?.aborted) {
                reject(signal.reason);
                return;
            }

            const take = (): void => {
                signal?.removeEventListener("abort", leave);
                available -= 1;
                resolve(createRelease());
            };
            const leave = (): void => {
                waiting.delete(take);
                reject(signal?.reason);
            };
            if (available > 0) {
                take();
                return;
            }

            waiting.add(take);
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
