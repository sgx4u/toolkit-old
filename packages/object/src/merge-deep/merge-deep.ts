import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import { defineKey, isUnsafeKey } from "../utils/safe-key.util.js";
import type {
    ArrayMergeType,
    MergeDeepArgumentsType,
} from "./merge-deep.type.js";

/**
 * Merges objects into one, following nested plain objects.
 *
 * An `undefined` value does not replace an earlier one. Plain objects and arrays in the result are
 * copies; every other value, such as a `Date` or a `Map`, is taken as it is. An item of `objects`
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
    return objects.reduce<unknown>(
        (merged, object) =>
            mergeValue({
                first: merged,
                second: readOwn(object),
                arrays,
                open: new Map(),
            }),
        {},
    ) as Result;
}

/** Returns an array or plain object as it is, and the own properties of any other object. */
function readOwn(object: object): object {
    return Array.isArray(object) || isPlainObject(object)
        ? object
        : { ...object };
}

/** Returns `second` merged over `first`, without changing either. */
function mergeValue({
    first,
    second,
    arrays,
    open,
}: {
    first: unknown;
    second: unknown;
    arrays: ArrayMergeType;
    open: Map<unknown, unknown>;
}): unknown {
    const isList = Array.isArray(second);
    if (!isList && !isPlainObject(second)) return second;
    if (open.has(second)) return open.get(second);
    if (open.size >= maxDepth) return second;

    const base = (isList ? Array.isArray(first) : isPlainObject(first))
        ? (first as object)
        : undefined;
    const keepsFirst = base !== undefined && !(isList && arrays === "replace");
    const target = (
        isList ? (keepsFirst ? (base as unknown[]).slice() : []) : { ...base }
    ) as Record<string, unknown>;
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
            mergeValue({ first: current, second: value, arrays, open }),
        );
    }

    open.delete(second);
    return target;
}
