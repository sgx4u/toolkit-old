import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { DeepPartialType } from "../types/deep-partial.type.js";
import { defineKey } from "../utils/safe-key.util.js";
import type {
    OmitByArgumentsType,
    OmitByDeepArgumentsType,
    OmitByShallowArgumentsType,
} from "./omit-by.type.js";

/**
 * Copies an object without the entries that the predicate accepts.
 *
 * The predicate is called once for each own string key, in key order. By default only the top level
 * is read and the values are not copied, so an array given as `object` gives a plain object keyed by
 * index. With `deep`, it also reads nested plain objects, including the ones inside arrays, and
 * array items are never removed, so indexes stay. An object left empty stays. A value that
 * contains itself points to its copy, and nothing below 500 levels is changed. A class instance
 * given as `object` is read by its own properties.
 *
 * @example
 * omitBy({ object: { a: 1, b: 2 }, predicate: (value) => value > 1 });
 * // { a: 1 }
 *
 * @example
 * omitBy({
 *     object: { id: 1, items: [{ __typename: "Item", note: null }] },
 *     predicate: (_value, key) => key === "__typename",
 *     deep: true,
 * });
 * // { id: 1, items: [{ note: null }] }
 *
 * @see {@link pickBy}
 * @see {@link omit}
 * @see {@link removeEmptyValues}
 */
export function omitBy<Source extends object>(
    options: OmitByShallowArgumentsType<Source>,
): Partial<Source>;
export function omitBy<Source extends object>(
    options: OmitByDeepArgumentsType<Source>,
): DeepPartialType<Source>;
export function omitBy<Source extends object>(
    options: OmitByArgumentsType<Source>,
): DeepPartialType<Source>;
export function omitBy<Source extends object>({
    object,
    predicate,
    deep = false,
}: OmitByArgumentsType<Source>): object {
    const test = predicate as (value: unknown, key: string) => boolean;
    if (deep) return omitNested(object, test);

    const entries = Object.entries(object) as [string, Source[keyof Source]][];

    return Object.fromEntries(
        entries.filter(([key, value]) => !test(value, key)),
    ) as Partial<Source>;
}

/** Copies an object or array without the accepted entries at every level. */
function omitNested(
    root: object,
    predicate: (value: unknown, key: string) => boolean,
): object {
    const open = new Map<object, object>();

    return copy(root, 0);

    /** Copies one object or array. */
    function copy(node: object, depth: number): object {
        const isList = Array.isArray(node);
        const target: object = isList ? new Array(node.length) : {};
        open.set(node, target);
        for (const [key, value] of Object.entries(node)) {
            if (!isList && predicate(value, key)) continue;

            const isNested = Array.isArray(value) || isPlainObject(value);
            const child = isNested
                ? (open.get(value) ??
                  (depth + 1 < maxDepth ? copy(value, depth + 1) : value))
                : value;
            defineKey(target, key, child);
        }

        open.delete(node);
        return target;
    }
}
