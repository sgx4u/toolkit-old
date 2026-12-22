import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";

/**
 * Says whether a value contains itself, so that `JSON.stringify` would fail on it.
 *
 * Plain objects, arrays, `Map` and `Set` are searched, to 500 levels. A value that only appears
 * twice is not circular.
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

    return search(value);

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
