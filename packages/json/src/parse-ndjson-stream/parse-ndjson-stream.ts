import { parseJson } from "../parse-json/parse-json.js";
import type { ParseNdjsonStreamArgumentsType } from "./parse-ndjson-stream.type.js";

/**
 * Yields the value of each line of a stream of JSON Lines.
 *
 * A line may be split across chunks, and the last one needs no line break.
 * Blank lines are skipped. A line that is not JSON, such as a last line that was
 * cut off, goes to `onInvalidLine` and the stream continues. Values are parsed
 * as {@link parseJson} parses them. Leaving the loop early cancels the source.
 *
 * @throws When the source itself fails, with the source's error.
 * @example
 * const source = new ReadableStream<string>({
 *     start(controller) {
 *         controller.enqueue('{"a":1}\n{"a"');
 *         controller.enqueue(":2}");
 *         controller.close();
 *     },
 * });
 * const values = [];
 * for await (const value of parseNdjsonStream({ source })) values.push(value);
 * values; // [{ a: 1 }, { a: 2 }]
 */
export async function* parseNdjsonStream({
    source,
    onInvalidLine,
}: ParseNdjsonStreamArgumentsType): AsyncGenerator<unknown, void, undefined> {
    let lineNumber = 0;
    for await (const line of readLines(source)) {
        lineNumber += 1;
        if (line.trim() === "") continue;

        const value = parseJson(line);
        if (value !== undefined) {
            yield value;
            continue;
        }

        try {
            onInvalidLine?.(line.replace(/\r$/, ""), lineNumber);
        } catch {
            // A failing report must not end the stream.
        }
    }
}

/** Yields each line of the source, without its `\n`. */
async function* readLines(
    source: ParseNdjsonStreamArgumentsType["source"],
): AsyncGenerator<string, void, undefined> {
    let rest = "";
    for await (const chunk of readChunks(source)) {
        if (!chunk.includes("\n")) {
            rest += chunk;
            continue;
        }

        const lines = (rest + chunk).split("\n");
        rest = lines.pop()!;
        yield* lines;
    }

    if (rest !== "") yield rest;
}

/** Yields the chunks of an async iterable or a `ReadableStream`. */
async function* readChunks(
    source: ParseNdjsonStreamArgumentsType["source"],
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
