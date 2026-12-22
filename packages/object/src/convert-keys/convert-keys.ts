import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { defineKey } from "../utils/safe-key.util.js";
import type { ConvertKeysArgumentsType } from "./convert-keys.type.js";

/**
 * Copies an object with every key passed through a function, for example to change its case.
 *
 * When two keys convert to the same name, the later one wins. Values that are not plain objects or
 * arrays are not copied, and neither is anything below 500 levels of nesting.
 *
 * @example
 * convertKeys({ object: { a: { b: 1 } }, convert: (key) => key.toUpperCase(), deep: true });
 * // { A: { B: 1 } }
 *
 * @see {@link mapKeys}
 * @see {@link renameKeys}
 */
export function convertKeys<Result = Record<string, unknown>>({
    object,
    convert,
    deep = false,
}: ConvertKeysArgumentsType): Result {
    const copies = new Map<object, object>();

    return copy(object, 0) as Result;

    /** Copies one plain object or array, converting the keys of plain objects. */
    function copy(node: object, depth: number): object {
        const known = copies.get(node);
        if (known !== undefined) return known;

        const target: object = Array.isArray(node) ? [] : {};
        copies.set(node, target);
        for (const [key, value] of Object.entries(node)) {
            const nested =
                deep &&
                depth < maxDepth &&
                (Array.isArray(value) || isPlainObject(value));
            defineKey(
                target,
                Array.isArray(node) ? key : convert(key),
                nested ? copy(value as object, depth + 1) : value,
            );
        }

        return target;
    }
}
