import { maxDepth } from "../constants/limit.constant.js";
import type { IsEqualArgumentsType } from "../is-equal/is-equal.type.js";
import { isEqual } from "../is-equal/is-equal.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { ObjectChangeType } from "../types/object-change.type.js";
import type { PathSegmentType } from "../types/object-path.type.js";
import { createLoopTracker } from "../utils/loop-tracker.util.js";

/**
 * Lists what changes `first` into `second`.
 *
 * Two plain objects or two arrays are compared key by key and index by index; any other pair that
 * `isEqual` finds different is one change. Removed array items are listed from the last one, so
 * the list can be applied in order. Equal values give `[]`. Two objects held by two keys are
 * compared at both places. Two objects that are part of a loop are compared only once, so their
 * changes are listed at one path. Data nested deeper than 500 levels is not compared; each link of a
 * chain, such as a long linked list, is one level. The values in the list are not copied.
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
    const tracker = createLoopTracker();
    // One token for each pair of objects, and the pairs found to hold no change.
    const pairs = new Map<unknown, Map<unknown, object>>();
    const unchanged = new Set<object>();
    compare(first, second, []);

    return changes;

    /** Adds the changes between two values found at `path`. */
    function compare(
        before: unknown,
        after: unknown,
        path: PathSegmentType[],
    ): void {
        if (Object.is(before, after)) return;

        const isList = Array.isArray(before) && Array.isArray(after);
        if (!isList && !(isPlainObject(before) && isPlainObject(after))) {
            if (!isEqual({ first: before, second: after })) {
                changes.push({ path, kind: "changed", before, after });
            }

            return;
        }

        const pair = toPair(before, after);
        if (unchanged.has(pair) || path.length >= maxDepth) return;
        if (!tracker.enter(pair)) return;

        const count = changes.length;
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

        tracker.leave();
        if (changes.length === count) unchanged.add(pair);
    }

    /** Returns the same object each time for the same two values. */
    function toPair(before: unknown, after: unknown): object {
        const known = pairs.get(before) ?? new Map<unknown, object>();
        const pair = known.get(after) ?? {};
        pairs.set(before, known.set(after, pair));

        return pair;
    }
}
