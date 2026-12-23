import { extractJson } from "../extract-json/extract-json.js";
import { listFencedBlocks } from "./fence.util.js";
import { createReader, finishReader, readText } from "./json-reader.util.js";

/**
 * Reads the JSON value of model text, also when every quote in it is escaped,
 * as in a value that was written into a string twice.
 */
export function readLlmValue(
    text: string,
): { value: unknown; isComplete: boolean } | undefined {
    const read = readValue(text);
    if (read !== undefined || !/[[{]\s*\\"/.test(text)) return read;

    return readValue(text.replace(/\\(["\\])/g, "$1"));
}

/**
 * Reads the whole text when it is one value, else the first object or array in
 * it, else a single fenced or bare value.
 */
function readValue(
    text: string,
): { value: unknown; isComplete: boolean } | undefined {
    // White space at the end shows that a number before it is whole.
    const whole = readWhole(text.trimStart());
    if (whole?.isComplete) return whole;

    const extracted = extractJson(text);
    if (extracted !== undefined) return readWhole(extracted);

    return readWhole(listFencedBlocks(text)[0]?.content ?? text);
}

/** Reads text that holds one value and nothing after it. */
function readWhole(
    text: string,
): { value: unknown; isComplete: boolean } | undefined {
    const reader = createReader();
    const end = readText(reader, text);
    if (!reader.isDone) finishReader(reader);
    if (reader.isFailed || text.slice(end).trim() !== "") return undefined;

    if (!reader.hasRoot) return undefined;

    return { value: reader.root, isComplete: reader.isDone };
}
