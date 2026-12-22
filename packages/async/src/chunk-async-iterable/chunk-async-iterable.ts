import { assertCount } from "../utils/count.util.js";
import { closeIterator, openIterator } from "../utils/iterator.util.js";
import { wait } from "../utils/wait.util.js";
import type { ChunkAsyncIterableArgumentsType } from "./chunk-async-iterable.type.js";

/**
 * Groups the items of a stream into arrays of `size`.
 *
 * Use it to insert rows or send log lines in batches. The last group can be
 * smaller. With `maximumWait` a quiet source does not hold items back: a group
 * that is not full is given out when its first item has waited that long. When
 * the source fails, the items read so far come first, then the error. Leaving
 * the loop early closes the source.
 *
 * @throws As a rejection of the loop, the error of `source`, or a `RangeError` when `size` is not a positive integer or `Infinity`.
 * @example
 * for await (const rows of chunkAsyncIterable({ source: [1, 2, 3], size: 2 })) {
 *     console.log(rows); // [1, 2], then [3]
 * }
 * @see {@link createBatcher} Joins separate calls into one.
 */
export async function* chunkAsyncIterable<Item>({
    source,
    size,
    maximumWait,
}: ChunkAsyncIterableArgumentsType<Item>): AsyncGenerator<
    Item[],
    void,
    undefined
> {
    assertCount({
        functionName: "chunkAsyncIterable",
        name: "size",
        value: size,
    });

    const iterator = openIterator(source);
    let read: Promise<IteratorResult<Item>> | undefined;
    let isFinished = false;

    try {
        while (!isFinished) {
            const group: Item[] = [];
            const timer = new AbortController();
            let timeUp: Promise<"time up"> | undefined;
            let failure: { error: unknown } | undefined;

            while (group.length < size) {
                read ??= readStep(iterator);
                let step: IteratorResult<Item> | "time up";
                try {
                    step = await (timeUp === undefined
                        ? read
                        : Promise.race([read, timeUp]));
                } catch (error) {
                    failure = { error };
                    isFinished = true;
                    break;
                }
                if (step === "time up") break;

                read = undefined;
                if (step.done === true) {
                    isFinished = true;
                    break;
                }

                group.push(step.value);
                if (maximumWait !== undefined && timeUp === undefined) {
                    timeUp = wait(maximumWait, timer.signal).then(
                        () => "time up" as const,
                    );
                    timeUp.catch(() => undefined);
                }
            }

            timer.abort();
            if (group.length > 0) yield group;
            if (failure !== undefined) throw failure.error;
        }
    } finally {
        if (!isFinished) {
            await closeIterator({ iterator, isReading: read !== undefined });
        }
    }
}

/** Reads one item; a failure waits quietly until the loop looks at it. */
function readStep<Item>(
    iterator: AsyncIterator<Item> | Iterator<Item>,
): Promise<IteratorResult<Item>> {
    const step = (async () => iterator.next())();
    step.catch(() => undefined);

    return step;
}
