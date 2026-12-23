/** Yields the chunks of an async iterable or a `ReadableStream`. */
export async function* readChunks(
    source: AsyncIterable<string> | ReadableStream<string>,
): AsyncGenerator<string, void, undefined> {
    // Not every browser can iterate a `ReadableStream`, so it is read by hand.
    if (!("getReader" in source)) {
        yield* source;
        return;
    }

    const reader = source.getReader();
    try {
        for (;;) {
            const step = await reader.read();
            if (step.done) return;

            yield step.value;
        }
    } finally {
        reader.cancel().catch(() => undefined);
    }
}
