import { maximumDepth } from "../constants/depth.constant.js";
import { listFencedBlocks } from "../utils/fence.util.js";
import {
    createReader,
    finishReader,
    readText,
} from "../utils/json-reader.util.js";

/**
 * Returns the first JSON object or array in model text.
 *
 * A block fenced as `json`, or with no language, is searched before the rest of
 * the text. The result is the model's own text, so it may still need
 * {@link repairJson}. A value that the text ends inside is returned up to the
 * end. Text with no object or array returns `undefined`. One number in
 * brackets, such as the citation `[1]`, is returned only when there is nothing
 * else.
 *
 * @example
 * extractJson('Sure: {"a": 1} Done.'); // '{"a": 1}'
 * extractJson("```json\n[1, 2"); // "[1, 2"
 * extractJson("No data"); // undefined
 * @see {@link parseLlmJson}
 */
export function extractJson(text: string): string | undefined {
    for (const block of listFencedBlocks(text)) {
        if (block.language !== "json" && block.language !== "") continue;

        const found = findValue(block.content);
        if (found !== undefined) return found;
    }

    return findValue(text);
}

/**
 * Returns the first object or array that the tolerant reader accepts. A lone
 * number in brackets, such as a citation, counts only when nothing else does.
 */
function findValue(text: string): string | undefined {
    let citation: string | undefined;
    const bracket = /[[{]/g;
    for (let match = bracket.exec(text); match; match = bracket.exec(text)) {
        const { index } = match;
        // A bracket that prose puts in quotes, such as "[", opens nothing.
        if (text[index - 1] === '"' && text[index + 1] === '"') continue;

        const reader = createReader();
        const end = readText(reader, text, index);
        if (!reader.isDone) finishReader(reader, true);
        if (!reader.isFailed) {
            const value = text.slice(index, end).trimEnd();
            if (!/^\[\s*\d+\s*\]$/.test(value)) return value;

            citation ??= value;
        } else if (reader.frames.length >= maximumDepth) {
            // Searching on would return a part of a value that is too deep.
            break;
        }

        bracket.lastIndex = Math.max(end, index + 1);
    }

    return citation;
}
