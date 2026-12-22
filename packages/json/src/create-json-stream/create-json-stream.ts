import {
    createReader,
    readText,
    takeSnapshot,
} from "../utils/json-reader.util.js";
import type { JsonStreamType } from "./create-json-stream.type.js";

/**
 * Returns a reader for a JSON object or array that a model streams.
 *
 * Push each chunk of text and read the value so far whenever it is wanted. Prose
 * and a code fence before the value are skipped, and text after the value is
 * ignored. A cut-off string shows as far as it has arrived; a number or literal
 * shows once something follows it. Each read returns a value that later chunks
 * do not change. Nothing is read again, so small chunks stay cheap.
 *
 * @example
 * const stream = createJsonStream();
 * stream.push('Sure! {"name": "Ad');
 * stream.read(); // { value: { name: "Ad" }, complete: false }
 * stream.push('a", "age": 36}');
 * stream.read(); // { value: { name: "Ada", age: 36 }, complete: true }
 * @see {@link parsePartialJson}
 * @see {@link parseJsonArrayStream}
 */
export function createJsonStream(): JsonStreamType {
    let reader = createReader();
    let isStarted = false;

    return {
        push(chunk) {
            let from = 0;
            while (from < chunk.length && !reader.isDone) {
                if (!isStarted) {
                    const bracket = /[[{]/g;
                    bracket.lastIndex = from;
                    const match = bracket.exec(chunk);
                    if (match === null) return;

                    from = match.index;
                    isStarted = true;
                }

                from = readText(reader, chunk, from);
                if (reader.isFailed) {
                    reader = createReader();
                    isStarted = false;
                }
            }
        },
        read() {
            const snapshot = isStarted ? takeSnapshot(reader) : undefined;

            return (
                snapshot && { value: snapshot.value, complete: reader.isDone }
            );
        },
    };
}
