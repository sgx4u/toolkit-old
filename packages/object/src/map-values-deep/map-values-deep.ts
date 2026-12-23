import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { createLoopTracker } from "../utils/loop-tracker.util.js";
import { defineKey } from "../utils/safe-key.util.js";
import type { MapValuesDeepArgumentsType } from "./map-values-deep.type.js";

/**
 * Copies an object or array with every nested value passed through a function.
 *
 * Plain objects and arrays are entered and copied, so the result has the same shape. Every other
 * value, such as text, `null`, a `Date`, a `Map` or a class instance, is a leaf, and the mapper
 * gets it with its path. An object held by two keys is mapped at both places. An object that is
 * part of a loop is mapped only once, and its copy is used where it appears again, so a value that
 * contains itself points to its copy. Plain objects and arrays
 * below 500 levels of nesting are kept as they are. Of `object` itself only the own enumerable
 * properties are read: a class instance gives a plain object, and a `Map` or a `Date` gives `{}`
 * without a call to the mapper. The type parameter says what you expect to get;
 * it is not checked.
 *
 * @example
 * mapValuesDeep({
 *     object: { name: " Ann ", tags: [" a "] },
 *     mapper: (value) => (typeof value === "string" ? value.trim() : value),
 * });
 * // { name: "Ann", tags: ["a"] }
 *
 * @see {@link mapValues}
 * @see {@link evolve}
 * @see {@link walkObject}
 */
export function mapValuesDeep<Result = Record<string, unknown>>({
    object,
    mapper,
}: MapValuesDeepArgumentsType): Result {
    const copies = new Map<object, object>();
    const tracker = createLoopTracker();

    return copy(object, []) as Result;

    /** Copies one object or array, mapping the leaves inside it. */
    function copy(node: object, path: PathSegmentType[]): object {
        if (!tracker.enter(node)) return copies.get(node)!;

        const isList = Array.isArray(node);
        const target: object = isList ? new Array(node.length) : {};
        copies.set(node, target);
        for (const [key, value] of Object.entries(node)) {
            const childPath = [...path, isList ? Number(key) : key];
            defineKey(target, key, copyChild(value, childPath));
        }

        tracker.leave();
        return target;
    }

    /** Copies a nested plain object or array, and maps any other value. */
    function copyChild(value: unknown, path: PathSegmentType[]): unknown {
        if (!Array.isArray(value) && !isPlainObject(value)) {
            return mapper(value, path);
        }

        return path.length >= maxDepth ? value : copy(value, path);
    }
}
