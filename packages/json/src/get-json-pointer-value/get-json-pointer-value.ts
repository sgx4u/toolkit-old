import { parseJsonPointer } from "../parse-json-pointer/parse-json-pointer.js";
import { missing, readChild } from "../utils/json-pointer.util.js";
import type { GetJsonPointerValueArgumentsType } from "./get-json-pointer-value.type.js";

/**
 * Returns the value a JSON Pointer names in a document.
 *
 * A malformed pointer, or one that leads nowhere, returns `undefined`. Only own
 * properties are read.
 *
 * @example
 * getJsonPointerValue({ document: { a: [5, 6] }, pointer: "/a/1" }); // 6
 * getJsonPointerValue({ document: {}, pointer: "/a" }); // undefined
 * @see {@link queryJson}
 */
export function getJsonPointerValue({
    document,
    pointer,
}: GetJsonPointerValueArgumentsType): unknown {
    const tokens = parseJsonPointer(pointer);
    if (tokens === undefined) return undefined;

    let value = document;
    for (const token of tokens) {
        value = readChild(value, token);
        if (value === missing) return undefined;
    }

    return value;
}
