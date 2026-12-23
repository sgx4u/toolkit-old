import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { readOwn } from "../utils/read-own.util.js";
import { defineKey, isUnsafeKey } from "../utils/safe-key.util.js";
import type {
    ArrayMergeType,
    MergeDeepArgumentsType,
} from "./merge-deep.type.js";

/** What one call of `mergeDeep` keeps while it works. */
type MergeStateType = {
    arrays: ArrayMergeType;
    owned: WeakSet<object>;
    /** Whether the merge of the current object holds a copy in two places. */
    hasShared: boolean;
};

/** The copies made while one object is merged, by the value merged into and the value merged. */
type CopiesType = {
    open: Map<unknown, unknown>;
    done: Map<unknown, Map<unknown, unknown>>;
};

/**
 * Merges objects into one, following nested plain objects.
 *
 * An `undefined` value does not replace an earlier one. Plain objects and arrays in the result are
 * copies, and an object merged twice into the same value is one copy. Every other value, such as a
 * `Date` or a `Map`, is taken as it is. An item of `objects`
 * that is itself a class instance is read by its own properties, so its methods are not in the
 * result. A `__proto__` key is skipped. An empty list gives `{}`.
 *
 * @example
 * mergeDeep({ objects: [{ a: { b: 1 }, list: [1] }, { a: { c: 2 }, list: [2] }] });
 * // { a: { b: 1, c: 2 }, list: [2] }
 *
 * @see {@link defaultsDeep}
 */
export function mergeDeep<Result = Record<string, unknown>>({
    objects,
    arrays = "replace",
}: MergeDeepArgumentsType): Result {
    // The copies made here are written into again, so merging many objects stays linear.
    const merge: MergeStateType = {
        arrays,
        owned: new WeakSet(),
        hasShared: false,
    };

    return objects.reduce<unknown>((merged, object) => {
        const result = mergeValue({
            first: merged,
            second: readOwn(object),
            merge,
            copies: { open: new Map(), done: new Map() },
        });
        // A copy held in two places must not be written into again.
        if (merge.hasShared) merge.owned = new WeakSet();
        merge.hasShared = false;

        return result;
    }, {}) as Result;
}

/** Returns `second` merged over `first`, without changing either. */
function mergeValue({
    first,
    second,
    merge,
    copies,
}: {
    first: unknown;
    second: unknown;
    merge: MergeStateType;
    copies: CopiesType;
}): unknown {
    const isList = Array.isArray(second);
    if (!isList && !isPlainObject(second)) return second;
    const base = (isList ? Array.isArray(first) : isPlainObject(first))
        ? (first as object)
        : undefined;
    const { open, done } = copies;
    const known = open.get(second) ?? done.get(base)?.get(second);
    if (known !== undefined) {
        merge.hasShared = true;
        return known;
    }

    if (open.size >= maxDepth) return second;

    const { arrays, owned } = merge;
    const keepsFirst = base !== undefined && !(isList && arrays === "replace");
    const isReused = keepsFirst && !merge.hasShared && owned.has(base);
    const copyBase = (): unknown => {
        if (!isList) return { ...base };

        return keepsFirst ? (base as unknown[]).slice() : [];
    };
    const target = (isReused ? base : copyBase()) as Record<string, unknown>;
    owned.add(target);
    const offset =
        isList && arrays === "concat" ? (target as unknown as []).length : 0;
    open.set(second, target);

    for (const [key, value] of Object.entries(second as object)) {
        if (isUnsafeKey(key)) continue;

        const targetKey = offset > 0 ? String(offset + Number(key)) : key;
        const current = Object.hasOwn(target, targetKey)
            ? target[targetKey]
            : undefined;
        if (value === undefined && current !== undefined) continue;

        defineKey(
            target,
            targetKey,
            mergeValue({ first: current, second: value, merge, copies }),
        );
    }

    open.delete(second);
    done.set(base, (done.get(base) ?? new Map()).set(second, target));
    return target;
}
