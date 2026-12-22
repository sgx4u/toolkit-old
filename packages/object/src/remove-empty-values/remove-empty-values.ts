import { maxDepth } from "../constants/limit.constant.js";
import { isEmptyObject } from "../is-empty-object/is-empty-object.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { RemoveEmptyValuesArgumentsType } from "./remove-empty-values.type.js";

/**
 * Copies an object without the keys that hold `undefined`, `null`, `""`, `[]` or `{}`.
 *
 * `0`, `false` and `NaN` are kept. With `deep`, empty items also leave nested arrays, and a
 * container that ends up empty is removed too.
 *
 * @example
 * removeEmptyValues({ object: { a: "", b: 0, c: { d: null } }, deep: true });
 * // { b: 0 }
 *
 * @see {@link omitBy}
 */
export function removeEmptyValues<Source extends object>({
    object,
    deep = false,
}: RemoveEmptyValuesArgumentsType<Source>): Partial<Source> {
    const open = new Set<unknown>();

    return clean(object) as Partial<Source>;

    /** Copies one plain object or array without its empty values. */
    function clean(node: unknown): unknown {
        if (!Array.isArray(node) && !isPlainObject(node)) return node;
        if (open.has(node) || open.size >= maxDepth) return node;

        open.add(node);
        const entries = Object.entries(node).flatMap(([key, value]) => {
            const cleaned = deep ? clean(value) : value;
            return isEmpty(cleaned) ? [] : [[key, cleaned] as const];
        });
        open.delete(node);

        return Array.isArray(node)
            ? entries.map(([, value]) => value)
            : Object.fromEntries(entries);
    }
}

/** Says whether a value counts as empty. */
function isEmpty(value: unknown): boolean {
    if (value === undefined || value === null || value === "") return true;
    if (Array.isArray(value)) return value.length === 0;

    return isEmptyObject(value);
}
