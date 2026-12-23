import { maxDepth } from "../constants/limit.constant.js";
import { formatObjectPath } from "../format-object-path/format-object-path.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { createLoopTracker } from "../utils/loop-tracker.util.js";
import { readOwn } from "../utils/read-own.util.js";

/**
 * Turns nested objects and arrays into one object keyed by path text.
 *
 * Empty objects, empty arrays and every other value stay as values, and so is anything below 500
 * levels. An object held by two keys is flattened at both places. An object that is part of a loop
 * is flattened only once, and stays as a value where it appears again. A class instance given as
 * `object` is read by its own properties; one nested inside stays as a value. A key that is empty
 * or holds `.`, `[` or `]` is written as it is and does not unflatten back.
 *
 * @example
 * flattenObject({ a: { b: [1, 2] } });
 * // { "a.b[0]": 1, "a.b[1]": 2 }
 *
 * @see {@link unflattenObject}
 */
export function flattenObject(object: object): Record<string, unknown> {
    const entries: [string, unknown][] = [];
    const tracker = createLoopTracker();
    flatten(readOwn(object), []);

    return Object.fromEntries(entries);

    /** Adds the entries of one value found at `path`. */
    function flatten(node: unknown, path: PathSegmentType[]): void {
        const isList = Array.isArray(node);
        const children =
            (isList || isPlainObject(node)) && path.length < maxDepth
                ? Object.entries(node as object)
                : [];
        if (children.length === 0 || !tracker.enter(node as object)) {
            if (path.length > 0) entries.push([formatObjectPath(path), node]);
            return;
        }

        for (const [key, child] of children) {
            flatten(child, [...path, isList ? Number(key) : key]);
        }

        tracker.leave();
    }
}
