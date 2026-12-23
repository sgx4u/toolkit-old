import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { readOwn } from "../utils/read-own.util.js";

/**
 * Says whether a value contains itself.
 *
 * Plain objects, arrays, `Map` and `Set` are searched, to 500 levels, and so are the own properties
 * of a class instance given as `value`. A class instance nested inside is not searched. A value
 * that only appears twice is not circular. The answer is not the same as whether `JSON.stringify`
 * fails: it writes a `Map` as `{}`, and it reads class instances.
 *
 * @example
 * const node: { self?: unknown } = {};
 * node.self = node;
 * hasCircularReference(node);
 * // true
 */
export function hasCircularReference(value: unknown): boolean {
    const open = new Set<unknown>();
    const done = new Set<unknown>();

    const children = listChildren(value);
    if (children !== undefined) return search(value);
    if (typeof value !== "object" || value === null) return false;

    // A class instance given whole: its own properties may lead back to it.
    open.add(value);
    return Object.values(readOwn(value)).some(search);

    /** Says whether a cycle is reached from `node`. */
    function search(node: unknown): boolean {
        if (open.has(node)) return true;
        if (done.has(node) || open.size >= maxDepth) return false;

        const children = listChildren(node);
        if (children === undefined) return false;

        open.add(node);
        if (children.some(search)) return true;

        open.delete(node);
        done.add(node);
        return false;
    }
}

/** Lists what a container holds, or nothing for a value that is not searched. */
function listChildren(node: unknown): unknown[] | undefined {
    if (Array.isArray(node) || isPlainObject(node)) return Object.values(node);
    if (node instanceof Map) return [...node.keys(), ...node.values()];

    return node instanceof Set ? [...node] : undefined;
}
