import type { AsyncSourceType } from "../types/async-source.type.js";
import { closeIterator, openIterator } from "../utils/iterator.util.js";

type ReadType<Item> = {
    iterator: AsyncIterator<Item> | Iterator<Item>;
    step: IteratorResult<Item>;
};

/**
 * Reads several streams at once and gives their items as they arrive.
 *
 * Items of one source keep their order; between sources, the one that is ready
 * first comes first. One item of each source is read ahead. The loop ends when
 * every source has ended. A failure of one source ends the loop and closes the
 * others, and so does leaving the loop early; neither waits for a source that
 * is still reading. No sources give no items.
 *
 * @throws As a rejection of the loop, the error of a source.
 * @example
 * for await (const item of mergeAsyncIterables([[1, 2], ["a"]])) {
 *     console.log(item); // 1, "a", 2
 * }
 * @see {@link mapAsyncIterable} Works on several items of one source at once.
 */
export async function* mergeAsyncIterables<Item>(
    sources: readonly AsyncSourceType<Item>[],
): AsyncGenerator<Item, void, undefined> {
    const reads = new Map<
        AsyncIterator<Item> | Iterator<Item>,
        Promise<ReadType<Item>>
    >();
    const read = (iterator: AsyncIterator<Item> | Iterator<Item>): void => {
        const next = (async () => ({
            iterator,
            step: await iterator.next(),
        }))();
        // The race below reports a failure when it is the first to settle.
        next.catch(() => {
            failed.add(iterator);
        });
        // Setting the key again moves it last, so every source gets its turn.
        reads.delete(iterator);
        reads.set(iterator, next);
    };
    const failed = new Set<AsyncIterator<Item> | Iterator<Item>>();

    try {
        for (const source of sources) read(openIterator(source));
        while (reads.size > 0) {
            const { iterator, step } = await Promise.race(reads.values());
            if (step.done === true) {
                reads.delete(iterator);
                continue;
            }

            read(iterator);
            yield step.value;
        }
    } finally {
        for (const iterator of reads.keys()) {
            if (!failed.has(iterator)) {
                await closeIterator({ iterator, isReading: true });
            }
        }
    }
}
