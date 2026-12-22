import { extractJson } from "../extract-json/extract-json.js";
import { listFencedBlocks } from "./fence.util.js";
import { createReader, finishReader, readText } from "./json-reader.util.js";

/**
 * Reads the JSON value of model text: the whole text when it is one value,
 * else the first object or array in it, else a single fenced or bare value.
 */
export function readLlmValue(
    text: string,
): { value: unknown; isComplete: boolean } | undefined {
    const whole = readWhole(text.trim());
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
    if (!reader.isDone) finishReader(reader, true);
    if (reader.isFailed || text.slice(end).trim() !== "") return undefined;

    if (!reader.hasRoot) return undefined;

    return { value: reader.root, isComplete: reader.isDone };
}
