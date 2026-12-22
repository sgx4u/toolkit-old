import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { defineKey } from "../utils/safe-key.util.js";
import type { SortKeysArgumentsType } from "./sort-keys.type.js";

/**
 * Copies an object with its keys in ascending order.
 *
 * Keys are compared by their UTF-16 code units. Array items keep their order, and JavaScript always
 * lists number-like keys first. Nothing below 500 levels of nesting is sorted.
 *
 * @example
 * Object.keys(sortKeys({ object: { b: 2, a: 1 } }));
 * // ["a", "b"]
 */
export function sortKeys<Source extends object>({
    object,
    deep = false,
}: SortKeysArgumentsType<Source>): Source {
    const copies = new Map<object, object>();

    return copy(object, 0) as Source;

    /** Copies one plain object or array, in sorted key order for a plain object. */
    function copy(node: object, depth: number): object {
        const known = copies.get(node);
        if (known !== undefined) return known;

        const target: object = Array.isArray(node) ? [] : {};
        copies.set(node, target);
        const keys = Object.keys(node);
        if (!Array.isArray(node)) keys.sort();
        for (const key of keys) {
            const value = (node as Record<string, unknown>)[key];
            const nested =
                deep &&
                depth < maxDepth &&
                (Array.isArray(value) || isPlainObject(value));
            defineKey(
                target,
                key,
                nested ? copy(value as object, depth + 1) : value,
            );
        }

        return target;
    }
}
