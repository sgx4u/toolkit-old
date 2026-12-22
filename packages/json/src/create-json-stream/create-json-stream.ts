import {
    createReader,
    readText,
    takeSnapshot,
    type JsonReaderType,
} from "../utils/json-reader.util.js";
import type { JsonStreamType } from "./create-json-stream.type.js";

/**
 * Returns a reader for a JSON object or array that a model streams.
 *
 * Push each chunk of text and read the value so far whenever it is wanted. Prose
 * and a code fence before the value are skipped, a bracket in quotes such as
 * `"["` included, and text after the value is ignored. One number in brackets,
 * such as the citation `[1]`, shows with `complete: false`, and an object or
 * array that follows replaces it. A cut-off string shows as far as it has
 * arrived; a number or literal shows once something follows it.
 *
 * No text is read again, so small chunks stay cheap. Each read returns a value
 * that later chunks do not change, so it copies the arrays and objects that are
 * still open: on a very long list, do not read after every small chunk.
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
    let isAfterQuote = false;
    let lastCharacter = "";
    let citation: number | undefined;

    return {
        push(chunk) {
            let from = 0;
            while (from < chunk.length && !reader.isDone) {
                if (!isStarted) {
                    const bracket = /[[{]/g;
                    bracket.lastIndex = from;
                    const match = bracket.exec(chunk);
                    if (match === null) break;

                    from = match.index;
                    isStarted = true;
                    const before = from > 0 ? chunk[from - 1] : lastCharacter;
                    isAfterQuote = before === '"';
                    readText(reader, match[0]);
                    from += 1;
                    continue;
                }

                // A bracket that prose puts in quotes, such as "[", opens nothing.
                if (isAfterQuote && chunk[from] === '"') {
                    reader = createReader();
                    isStarted = false;
                    isAfterQuote = false;
                    from += 1;
                    continue;
                }

                isAfterQuote = false;
                from = readText(reader, chunk, from);
                const number = readCitation(reader);
                if (number !== undefined) citation ??= number;

                if (reader.isFailed || number !== undefined) {
                    reader = createReader();
                    isStarted = false;
                }
            }

            lastCharacter = chunk.at(-1) ?? lastCharacter;
        },
        read() {
            const snapshot = isStarted ? takeSnapshot(reader) : undefined;
            if (snapshot) {
                return { value: snapshot.value, complete: reader.isDone };
            }

            return citation === undefined
                ? undefined
                : { value: [citation], complete: false };
        },
    };
}

/** Returns the number of a closed value such as `[1]`, which may be a citation. */
function readCitation({ isDone, root }: JsonReaderType): number | undefined {
    if (!isDone || !Array.isArray(root) || root.length !== 1) return undefined;

    const [item] = root as unknown[];

    return Number.isInteger(item) && (item as number) >= 0
        ? (item as number)
        : undefined;
}
