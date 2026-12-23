import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { defineKey } from "../utils/safe-key.util.js";

const removedKeys: ReadonlySet<string> = new Set([
    "__proto__",
    "constructor",
    "prototype",
]);

/**
 * Copies untrusted data, such as parsed JSON, without the keys that can reach a prototype.
 *
 * `__proto__`, `constructor` and `prototype` are removed from every plain object, also inside
 * arrays. Anything below 500 levels becomes `undefined`. Other values are taken by reference,
 * so a class instance, also one given as `value`, is returned with its keys.
 *
 * @example
 * sanitizeObject(JSON.parse('{"a":1,"__proto__":{"admin":true}}'));
 * // { a: 1 }
 */
export function sanitizeObject<Value>(value: Value): Value {
    const copies = new Map<unknown, unknown>();

    return clean(value, 0) as Value;

    /** Copies one value without unsafe keys. */
    function clean(node: unknown, depth: number): unknown {
        const isList = Array.isArray(node);
        if (!isList && !isPlainObject(node)) return node;
        if (copies.has(node)) return copies.get(node);
        if (depth >= maxDepth) return undefined;

        const target: object = isList ? [] : {};
        copies.set(node, target);
        for (const [key, child] of Object.entries(node)) {
            if (removedKeys.has(key)) continue;

            defineKey(target, key, clean(child, depth + 1));
        }

        return target;
    }
}
