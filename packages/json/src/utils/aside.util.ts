import type { JsonReaderType } from "./json-reader.util.js";

/**
 * Tells whether a closed value may be a part of the prose, so that an object or
 * array that follows is taken instead: one number in brackets, such as the
 * citation `[1]`, an empty array, such as a Markdown task box, or an array
 * directly after a word, such as `data["name"]`. `before` is the character in
 * front of the value.
 */
export function readAside(
    { isDone, root }: JsonReaderType,
    before: string,
): "citation" | "other" | undefined {
    if (!isDone || !Array.isArray(root)) return undefined;

    const items = root as unknown[];
    const [first] = items;
    if (items.length === 1 && Number.isInteger(first) && Number(first) >= 0) {
        return "citation";
    }

    const isAfterWord = /[\p{L}\p{N}_$\]]/u.test(before);

    return items.length === 0 || isAfterWord ? "other" : undefined;
}
