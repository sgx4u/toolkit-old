import type { AsyncItemsType } from "./to-async-iterable.type.js";

/**
 * Reads an array, a stream or another source of items as an async iterable.
 *
 * It takes an iterable, an async iterable, a `ReadableStream`, or a promise of
 * one, so one `for await` loop reads them all. A `ReadableStream` is read
 * through its reader, which also works in browsers where a stream is not
 * iterable. Leaving the loop early cancels the stream or closes the source.
 *
 * @throws As a rejection of the loop, the error of the source.
 * @example
 * for await (const bytes of toAsyncIterable(new Blob(["hi"]).stream())) {
 *     bytes.length // 2
 * }
 * @see {@link mapAsyncIterable} Changes each item.
 */
export async function* toAsyncIterable<Item>(
    source: AsyncItemsType<Item> | Promise<AsyncItemsType<Item>>,
): AsyncGenerator<Item, void, undefined> {
    const items = await source;
    if (!("getReader" in items)) {
        yield* items;
        return;
    }

    const reader = items.getReader();
    let isFinished = false;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                isFinished = true;
                return;
            }
            yield value;
        }
    } finally {
        // Cancelling a stream that failed rejects with the error already thrown.
        if (!isFinished) await reader.cancel().catch(() => undefined);
        reader.releaseLock();
    }
}
