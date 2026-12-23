import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { defineKey } from "../utils/safe-key.util.js";

/**
 * Copies a value and everything nested in it.
 *
 * Plain objects, arrays, `Date`, `RegExp`, `Map`, `Set` and typed arrays are copied, and
 * references that repeat, including a value inside itself, stay repeated in the copy. Functions,
 * class instances (also one given as `value`), every other object and anything below 500 levels are
 * taken by reference. A
 * subclass of `Date`, `RegExp`, `Map`, `Set` or `Array` is copied as the built-in it extends, and a
 * typed array keeps its class, such as a Node `Buffer`. Symbol keys are not copied.
 *
 * @example
 * cloneDeep({ a: [new Date(0)] });
 * // { a: [new Date(0)] }, with a separate array and date
 */
export function cloneDeep<Value>(value: Value): Value {
    return copyValue(value, new Map(), 0) as Value;
}

/** Copies one value, reusing the copy of a value that was met before. */
function copyValue(
    value: unknown,
    copies: Map<unknown, unknown>,
    depth: number,
): unknown {
    if (typeof value !== "object" || value === null) return value;
    if (copies.has(value)) return copies.get(value);
    if (depth >= maxDepth) return value;

    const copy = createCopy(value);
    if (copy === undefined) return value;

    copies.set(value, copy);
    const nested = (item: unknown): unknown =>
        copyValue(item, copies, depth + 1);
    if (copy instanceof Map) {
        for (const [key, item] of value as Map<unknown, unknown>) {
            copy.set(nested(key), nested(item));
        }
    } else if (copy instanceof Set) {
        for (const item of value as Set<unknown>) copy.add(nested(item));
    } else if (Array.isArray(copy) || isPlainObject(copy)) {
        for (const [key, item] of Object.entries(value)) {
            defineKey(copy, key, nested(item));
        }
    }

    return copy;
}

/** Makes the copy of one object before its contents, or nothing for a kind that is not copied. */
function createCopy(value: object): object | undefined {
    if (Array.isArray(value)) return new Array<unknown>(value.length);
    if (isPlainObject(value)) {
        return Object.create(
            Object.getPrototypeOf(value) as object | null,
        ) as object;
    }

    if (value instanceof Date) return new Date(value.getTime());
    if (value instanceof RegExp) return new RegExp(value);
    if (value instanceof Map) return new Map();
    if (value instanceof Set) return new Set();
    if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
        // `slice` on a Node `Buffer` shares its memory, so bytes are copied by the constructor.
        if (value instanceof Uint8Array) {
            return Object.setPrototypeOf(
                new Uint8Array(value),
                Object.getPrototypeOf(value) as object,
            ) as object;
        }

        return (value as Float64Array).slice();
    }

    return undefined;
}
