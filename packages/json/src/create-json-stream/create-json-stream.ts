import { maximumDepth } from "../constants/depth.constant.js";
import { readAside } from "../utils/aside.util.js";
import {
    createReader,
    readText,
    takeSnapshot,
} from "../utils/json-reader.util.js";
import {
    createSkip,
    skipValue,
    type SkipType,
} from "../utils/skip-value.util.js";
import type { JsonStreamType } from "./create-json-stream.type.js";

/**
 * Returns a reader for a JSON object or array that a model streams.
 *
 * Push each chunk of text and read the value so far whenever it is wanted. Prose
 * and a code fence before the value are skipped, a bracket in quotes such as
 * `"["` included, and text after the value is ignored. A cut-off string shows as
 * far as it has arrived; a number or literal shows once something follows it.
 * A value nested past 500 levels ends the reading. A part of a broken value is
 * never shown: once a bracket has clearly started as JSON, as
 * {@link extractJson} describes, and then cannot be read, the stream skips to
 * its matching bracket.
 *
 * Brackets that look like a part of the prose show with `complete: false`, and
 * an object or other array that follows replaces them: one number such as the
 * citation `[1]`, a list of up to five whole numbers such as `[1, 2]`, an empty
 * array or object, and an array directly after a word, such as `data["name"]`.
 *
 * No text is read again, so small chunks stay cheap. So a quote in the prose,
 * such as `[’90s]` or `["a" is required]`, can hide the value after it, where
 * {@link extractJson} goes back for it. Each read returns a value
 * that later chunks do not change, so it copies the arrays and objects that are
 * still open: on a very long list, do not read after every small chunk.
 *
 * @example
 * const stream = createJsonStream();
 * stream.push('Sure! {"name": "Ad');
 * stream.read(); // { value: { name: "Ad" }, complete: false }
 * stream.push('a", "age": 36}');
 * stream.read(); // { value: { name: "Ada", age: 36 }, complete: true }
 * @see {@link extractJson}
 * @see {@link parsePartialJson}
 * @see {@link parseJsonArrayStream}
 */
export function createJsonStream(): JsonStreamType {
    let reader = createReader();
    let isStarted = false;
    let isAfterQuote = false;
    let isTooDeep = false;
    let skip: SkipType | undefined;
    let lastCharacter = "";
    let before = "";
    let numbers: object | undefined;
    let aside: object | undefined;
    let citation: object | undefined;

    return {
        push(chunk) {
            let from = 0;
            while (from < chunk.length && !reader.isDone && !isTooDeep) {
                if (skip) {
                    from = skipValue(skip, chunk, from);
                    if (skip.depth === 0) skip = undefined;
                    continue;
                }

                if (!isStarted) {
                    const bracket = /[[{]/g;
                    bracket.lastIndex = from;
                    const match = bracket.exec(chunk);
                    if (match === null) break;

                    from = match.index;
                    isStarted = true;
                    before = from > 0 ? chunk.charAt(from - 1) : lastCharacter;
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
                const kind = readAside(reader, before);
                if (kind === "citation") citation ??= reader.root as object;
                else if (kind === "numbers") numbers ??= reader.root as object;
                else if (kind) aside ??= reader.root as object;

                // Searching on would show a part of a value that is too deep.
                isTooDeep =
                    reader.isFailed && reader.frames.length >= maximumDepth;
                if (reader.isFailed || kind) {
                    if (reader.isFailed && reader.isClearlyJson) {
                        skip = createSkip(reader.frames.length);
                    }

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

            const found = numbers ?? aside ?? citation;

            if (!found) return undefined;

            const value = Array.isArray(found) ? [...(found as unknown[])] : {};

            return { value, complete: false };
        },
    };
}
