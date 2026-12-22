import { assertCount } from "../utils/count.util.js";
import { abortError } from "../utils/error.util.js";
import type {
    CreateQueueArgumentsType,
    QueueType,
} from "./create-queue.type.js";

type WaitingTaskType = {
    priority: number;
    signal: AbortSignal | undefined;
    start: () => void;
    /** Rejects the task and stops listening to its signal. */
    drop: (reason: unknown) => void;
};

/**
 * Returns a queue of tasks with priorities that can be paused, cleared and
 * waited for.
 *
 * Tasks run one at a time unless `concurrency` says more. A task that fails
 * rejects its own promise and the queue goes on.
 *
 * @throws {@link RangeError} When `concurrency` is not a positive integer or `Infinity`.
 * @throws As a rejection of a task, the error of its `run`, the reason of its `signal`, or an `AbortError` `DOMException` when `clear` drops it.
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
    assertCount({
        functionName: "createQueue",
        name: "concurrency",
        value: concurrency,
    });

    // The tasks before `head` have left the line. They are removed in groups,
    // because removing the first one each time is slow for a long list.
    const waiting: WaitingTaskType[] = [];
    let head = 0;
    let idleListeners: (() => void)[] = [];
    let active = 0;
    let isPaused = false;

    /** Starts waiting tasks while there is room, and reports an idle queue. */
    function pump(): void {
        while (!isPaused && active < concurrency && head < waiting.length) {
            const task = waiting[head] as WaitingTaskType;
            head += 1;
            // Its own listener, still to be called, rejects an aborted task.
            if (task.signal?.aborted) continue;

            active += 1;
            task.start();
        }
        if (head * 2 >= waiting.length) {
            waiting.splice(0, head);
            head = 0;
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
                    signal,
                    drop: (reason) => {
                        signal?.removeEventListener("abort", leave);
                        reject(reason);
                    },
                    start: () => {
                        signal?.removeEventListener("abort", leave);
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
                /** Takes an aborted task out of the queue. */
                const leave = (): void => {
                    const place = waiting.indexOf(task, head);
                    if (place !== -1) waiting.splice(place, 1);
                    task.drop(signal?.reason);
                    pump();
                };
                signal?.addEventListener("abort", leave, { once: true });
                const place = findPlace({ waiting, head, priority });
                waiting.splice(place, 0, task);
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
            const dropped = waiting.splice(0).slice(head);
            head = 0;
            for (const task of dropped) {
                task.drop(abortError("The queue was cleared."));
            }
            pump();
        },
        getSize: () => waiting.length - head,
        getActiveCount: () => active,
        onIdle: () =>
            new Promise((resolve) => {
                idleListeners.push(resolve);
                pump();
            }),
    };
}

/** The place from `head` on behind every task of the same or a higher priority. */
function findPlace({
    waiting,
    head,
    priority,
}: {
    waiting: readonly WaitingTaskType[];
    head: number;
    priority: number;
}): number {
    let low = head;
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
