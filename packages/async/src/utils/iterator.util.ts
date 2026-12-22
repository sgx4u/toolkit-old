import type { AsyncSourceType } from "../types/async-source.type.js";

/** Starts reading a source, async or not. */
export function openIterator<Item>(
    source: AsyncSourceType<Item>,
): AsyncIterator<Item> | Iterator<Item> {
    return Symbol.asyncIterator in source
        ? source[Symbol.asyncIterator]()
        : source[Symbol.iterator]();
}

/**
 * Tells a source that no more items are wanted.
 *
 * It waits for the source to close, except while an item is still being read:
 * a source that hangs would then hang the caller too.
 */
export async function closeIterator<Item>({
    iterator,
    isReading,
}: {
    iterator: AsyncIterator<Item> | Iterator<Item>;
    isReading: boolean;
}): Promise<void> {
    const closed = Promise.resolve(iterator.return?.());
    if (isReading) closed.catch(() => undefined);
    else await closed;
}
