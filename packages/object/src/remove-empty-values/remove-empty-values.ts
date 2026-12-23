import { maxDepth } from "../constants/limit.constant.js";
import { isEmptyObject } from "../is-empty-object/is-empty-object.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { DeepPartialType } from "../types/deep-partial.type.js";
import { readOwn } from "../utils/read-own.util.js";
import { defineKey } from "../utils/safe-key.util.js";
import type {
    RemoveEmptyValuesArgumentsType,
    RemoveEmptyValuesDeepArgumentsType,
    RemoveEmptyValuesShallowArgumentsType,
} from "./remove-empty-values.type.js";

/**
 * Copies an object without the keys that hold `undefined`, `null`, `""`, `[]` or `{}`.
 *
 * `0`, `false` and `NaN` are kept. With `deep`, empty items also leave nested arrays, and a
 * container that ends up empty is removed too. An object met twice is copied once, and a value that
 * contains itself points to its copy. A class instance given as `object` is read by its
 * own properties, so the result is a plain object; one nested inside stays as it is.
 *
 * @example
 * removeEmptyValues({ object: { a: "", b: 0, c: { d: null } }, deep: true });
 * // { b: 0 }
 *
 * @see {@link omitBy}
 */
export function removeEmptyValues<Source extends object>(
    options: RemoveEmptyValuesShallowArgumentsType<Source>,
): Partial<Source>;
export function removeEmptyValues<Source extends object>(
    options: RemoveEmptyValuesDeepArgumentsType<Source>,
): DeepPartialType<Source>;
export function removeEmptyValues<Source extends object>(
    options: RemoveEmptyValuesArgumentsType<Source>,
): DeepPartialType<Source>;
export function removeEmptyValues<Source extends object>({
    object,
    deep = false,
}: RemoveEmptyValuesArgumentsType<Source>): object {
    const copies = new Map<object, object>();
    const open = new Set<unknown>();

    return clean(readOwn(object), 0) as object;

    /** Copies one plain object or array without its empty values, once. */
    function clean(node: unknown, depth: number): unknown {
        if (!Array.isArray(node) && !isPlainObject(node)) return node;

        const known = copies.get(node);
        if (known !== undefined) return known;
        if (depth >= maxDepth) return node;

        const target: object = Array.isArray(node) ? [] : {};
        copies.set(node, target);
        open.add(node);
        for (const [key, value] of Object.entries(node)) {
            const cleaned = deep ? clean(value, depth + 1) : value;
            // The copy of a value that is still being filled is not empty in the end.
            if (!open.has(value) && isEmpty(cleaned)) continue;

            if (Array.isArray(target)) target.push(cleaned);
            else defineKey(target, key, cleaned);
        }

        open.delete(node);
        return target;
    }
}

/** Says whether a value counts as empty. */
function isEmpty(value: unknown): boolean {
    if (value === undefined || value === null || value === "") return true;
    if (Array.isArray(value)) return value.length === 0;

    return isEmptyObject(value);
}
