import { toMaximum } from "../utils/count.util.js";
import { abortError } from "../utils/error.util.js";
import type {
    CreateQueueArgumentsType,
    QueueType,
} from "./create-queue.type.js";

type WaitingTaskType = {
    priority: number;
    start: () => void;
    reject: (reason: unknown) => void;
};

/**
 * Returns a queue of tasks with priorities that can be paused, cleared and
 * waited for.
 *
 * Tasks run one at a time unless `concurrency` says more. A task that fails
 * rejects its own promise and the queue goes on. A `concurrency` below 1, or
 * `NaN`, is `1`.
 *
 * @example
 * const uploads = createQueue({ concurrency: 2 });
 * void uploads.add({ run: async () => "photo" });
 * await uploads.add({ run: async () => "text", priority: 1 }) // "text"
 * await uploads.onIdle()
 * @see {@link createLimiter} Is one function to call for each task, and limits how many start in an interval.
 */
export function createQueue({
    concurrency = 1,
}: CreateQueueArgumentsType = {}): QueueType {
    const maximumActive = toMaximum(concurrency);
    const waiting: WaitingTaskType[] = [];
    let idleListeners: (() => void)[] = [];
    let active = 0;
    let isPaused = false;

    /** Starts waiting tasks while there is room, and reports an idle queue. */
    function pump(): void {
        while (!isPaused && active < maximumActive && waiting.length > 0) {
            active += 1;
            waiting.shift()?.start();
        }
        if (active > 0 || waiting.length > 0) return;

        const listeners = idleListeners;
        idleListeners = [];
        for (const listener of listeners) listener();
    }

    return {
        add: ({ run, priority = 0, signal }) =>
            new Promise((resolve, reject) => {
                if (signal?.aborted) {
                    reject(signal.reason);
                    return;
                }

                const task: WaitingTaskType = {
                    priority,
                    reject,
                    start: () => {
                        signal?.removeEventListener("abort", drop);
                        // `run` is called in a later microtask, so it cannot reenter.
                        resolve(
                            Promise.resolve()
                                .then(run)
                                .finally(() => {
                                    active -= 1;
                                    pump();
                                }),
                        );
                    },
                };
                const drop = (): void => {
                    const place = waiting.indexOf(task);
                    if (place !== -1) waiting.splice(place, 1);
                    reject(signal?.reason);
                    pump();
                };
                signal?.addEventListener("abort", drop, { once: true });
                waiting.splice(findPlace({ waiting, priority }), 0, task);
                pump();
            }),
        pause: () => {
            isPaused = true;
        },
        resume: () => {
            isPaused = false;
            pump();
        },
        clear: () => {
            for (const task of waiting.splice(0)) {
                task.reject(abortError("The queue was cleared."));
            }
            pump();
        },
        getSize: () => waiting.length,
        getActiveCount: () => active,
        onIdle: () =>
            new Promise((resolve) => {
                idleListeners.push(resolve);
                pump();
            }),
    };
}

/** The place behind every waiting task of the same or a higher priority. */
function findPlace({
    waiting,
    priority,
}: {
    waiting: readonly WaitingTaskType[];
    priority: number;
}): number {
    let low = 0;
    let high = waiting.length;
    while (low < high) {
        const middle = (low + high) >>> 1;
        if ((waiting[middle] as WaitingTaskType).priority >= priority) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }

    return low;
}
