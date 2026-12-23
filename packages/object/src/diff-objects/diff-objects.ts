import { maxDepth } from "../constants/limit.constant.js";
import type { IsEqualArgumentsType } from "../is-equal/is-equal.type.js";
import { isEqual } from "../is-equal/is-equal.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { ObjectChangeType } from "../types/object-change.type.js";
import type { PathSegmentType } from "../types/object-path.type.js";

/**
 * Lists what changes `first` into `second`.
 *
 * Two plain objects or two arrays are compared key by key and index by index; any other pair that
 * `isEqual` finds different is one change. Removed array items are listed from the last one, so
 * the list can be applied in order. Equal values give `[]`. Data that contains itself or is nested
 * deeper than 500 levels is not compared there again. The values in the list are not copied.
 * Symbol keys are ignored. Class instances are compared as `isEqual` does, so two different ones
 * give one change.
 *
 * @example
 * diffObjects({ first: { a: 1, b: 2 }, second: { a: 3 } });
 * // [{ path: ["a"], kind: "changed", before: 1, after: 3 }, { path: ["b"], kind: "removed", before: 2 }]
 *
 * @see {@link applyObjectPatch}
 * @see {@link revertObjectPatch}
 */
export function diffObjects({
    first,
    second,
}: IsEqualArgumentsType): ObjectChangeType[] {
    const changes: ObjectChangeType[] = [];
    const open = new Set<unknown>();
    compare(first, second, []);

    return changes;

    /** Adds the changes between two values found at `path`. */
    function compare(
        before: unknown,
        after: unknown,
        path: PathSegmentType[],
    ): void {
        const isList = Array.isArray(before) && Array.isArray(after);
        if (!isList && !(isPlainObject(before) && isPlainObject(after))) {
            if (!isEqual({ first: before, second: after })) {
                changes.push({ path, kind: "changed", before, after });
            }

            return;
        }

        if (open.has(before) || path.length >= maxDepth) return;

        open.add(before);
        const left = before as Record<string, unknown>;
        const right = after as Record<string, unknown>;
        const toSegment = (key: string): PathSegmentType =>
            isList ? Number(key) : key;
        const removed: ObjectChangeType[] = [];
        for (const key of Object.keys(left)) {
            const childPath = [...path, toSegment(key)];
            if (Object.hasOwn(right, key)) {
                compare(left[key], right[key], childPath);
            } else {
                removed.push({
                    path: childPath,
                    kind: "removed",
                    before: left[key],
                });
            }
        }

        // One push per change: spreading a long list into `push` overflows the call stack.
        for (const change of isList ? removed.reverse() : removed) {
            changes.push(change);
        }

        for (const key of Object.keys(right)) {
            if (Object.hasOwn(left, key)) continue;

            changes.push({
                path: [...path, toSegment(key)],
                kind: "added",
                after: right[key],
            });
        }

        open.delete(before);
    }
}
