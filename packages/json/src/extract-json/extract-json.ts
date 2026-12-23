import { maximumDepth } from "../constants/depth.constant.js";
import { readAside } from "../utils/aside.util.js";
import { listFencedBlocks } from "../utils/fence.util.js";
import {
    createReader,
    finishReader,
    readText,
    type JsonReaderType,
} from "../utils/json-reader.util.js";
import { createSkip, skipValue } from "../utils/skip-value.util.js";

/**
 * Returns the first JSON object or array in model text.
 *
 * A block fenced as `json`, or one with no language that starts with `{` or
 * `[`, is searched before the rest of the text. An opening fence starts a line
 * or ends one. The result is the model's own text, so it may still need
 * {@link repairJson}. A value that the text ends inside is returned up to the
 * end. Text with no object or array returns `undefined`.
 *
 * No part of a broken value of JSON is returned. A bracket has clearly started as
 * JSON when `{` is followed by a key, quoted or not, and then by anything but a
 * plain word, such as a colon, or by `true`, `false` or `null`; or when the
 * first item of `[` is an object or array, or a comma follows an item. When such
 * a value cannot be read, the search goes on after its matching bracket, and
 * finds nothing more when there is none. Another bracket that cannot be read, such as
 * `[see below]`, `["a" is required]` or `{curly}`, is a part of the prose, and
 * the search goes on where the reading stopped.
 *
 * Brackets that look like a part of the prose are returned only when no object
 * or other array is found: one number such as the citation `[1]`, a list of up
 * to five whole numbers such as `[1, 2]`, an empty array or object, an array directly
 * after a word, such as `data["name"]`, and a single-quoted text that never
 * ends, such as `[’90s]`.
 *
 * A quote in the prose can take a later bracket into a string. The search goes
 * back for that bracket, reading at most the length of the text a second time.
 *
 * @example
 * extractJson('Sure: {"a": 1} Done.'); // '{"a": 1}'
 * extractJson("```json\n[1, 2"); // "[1, 2"
 * extractJson('Set tags[] to {"a": 1}'); // '{"a": 1}'
 * extractJson('{"a" 1, "b": [2]}'); // undefined
 * extractJson("No data"); // undefined
 * @see {@link parseLlmJson}
 */
export function extractJson(text: string): string | undefined {
    for (const block of listFencedBlocks(text)) {
        const isJson =
            block.language === "json" ||
            (block.language === "" && /^\s*[[{]/.test(block.content));
        if (!isJson) continue;

        const found = findValue(block.content);
        if (found !== undefined) return found;
    }

    return findValue(text);
}

/**
 * Returns the first object or array that the tolerant reader accepts, by the
 * rules above. An aside of the prose counts only when nothing else does: a list
 * of numbers first, then another aside, and one number in brackets last.
 */
function findValue(text: string): string | undefined {
    let numbers: string | undefined;
    let aside: string | undefined;
    let citation: string | undefined;
    // The most that may be read again, so hostile text stays fast.
    let rereadLeft = text.length;
    const bracket = /[[{]/g;
    for (let match = bracket.exec(text); match; match = bracket.exec(text)) {
        const { index } = match;
        // A bracket that prose puts in quotes, such as "[", opens nothing.
        if (text[index - 1] === '"' && text[index + 1] === '"') continue;

        const reader = createReader();
        const end = readText(reader, text, index);
        const isProse = isQuoteOfProse(reader);
        if (!reader.isDone) finishReader(reader);
        if (!reader.isFailed) {
            const value = text.slice(index, end);
            const kind = isProse
                ? "other"
                : readAside(reader, text.charAt(index - 1));
            if (kind === undefined) return value;

            if (kind === "citation") citation ??= value;
            else if (kind === "numbers") numbers ??= value;
            else aside ??= value;
        } else if (reader.frames.length >= maximumDepth) {
            // Searching on would return a part of a value that is too deep.
            break;
        }

        let next = Math.max(end, index + 1);
        const lost = reader.lostBracket ?? reader.string?.bracket;
        if (reader.isFailed && reader.isClearlyJson) {
            // Never into it: a part of a broken value is not the answer.
            next = skipValue(createSkip(reader.frames.length), text, end);
        } else if ((reader.isFailed || isProse) && lost !== undefined) {
            if (end - lost <= rereadLeft) {
                rereadLeft -= end - lost;
                next = lost;
            }
        }

        bracket.lastIndex = next;
    }

    return numbers ?? aside ?? citation;
}

/**
 * Reports whether the text ended inside a single-quoted string before any item
 * or key was read, as after the apostrophe of `[’90s]`.
 */
function isQuoteOfProse({ isDone, frames, string }: JsonReaderType): boolean {
    const [frame] = frames;

    return (
        !isDone &&
        frames.length === 1 &&
        string?.closers.includes("'") === true &&
        Object.keys(frame!.value).length === 0 &&
        frame!.key === ""
    );
}
