import { writeSortedJson } from "../utils/write-sorted-json.util.js";
import type { StringifyJsonArgumentsType } from "./stringify-json.type.js";

/**
 * Writes a value as JSON text, and returns `undefined` instead of throwing.
 *
 * It follows `JSON.stringify`: `toJSON` is called, and `undefined` properties
 * are left out. A cycle, a `BigInt`, nesting too deep for the engine and a value
 * with no JSON form, such as a function, return `undefined`.
 *
 * @example
 * stringifyJson({ value: { b: 1, a: 2 }, sortKeys: true }); // '{"a":2,"b":1}'
 * stringifyJson({ value: [1], space: 2 }); // "[\n  1\n]"
 * stringifyJson({ value: 1n }); // undefined
 * @see {@link toJsonValue}
 * @see {@link serializeTypedJson}
 */
export function stringifyJson({
    value,
    space,
    sortKeys,
}: StringifyJsonArgumentsType): string | undefined {
    try {
        const text = JSON.stringify(value, null, space) as string | undefined;
        if (text === undefined || !sortKeys) return text;

        const indent =
            typeof space === "number"
                ? " ".repeat(Math.max(0, Math.min(10, space || 0)))
                : (space ?? "").slice(0, 10);

        return writeSortedJson(JSON.parse(text), indent);
    } catch {
        return undefined;
    }
}
