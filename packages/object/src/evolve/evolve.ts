import { maxDepth } from "../constants/limit.constant.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { KeyedCopyType } from "../types/keyed-copy.type.js";
import type { EvolveArgumentsType } from "./evolve.type.js";

/**
 * Copies an object, passing chosen values through their own function.
 *
 * A rule for a key the object does not have is ignored, and so are nested rules for a value that is
 * not a plain object.
 *
 * @example
 * evolve({
 *     object: { name: " Ann ", visits: { total: 1 } },
 *     rules: { name: (name) => name.trim(), visits: { total: (total) => total + 1 } },
 * });
 * // { name: "Ann", visits: { total: 2 } }
 *
 * @see {@link mapValues}
 */
export function evolve<Source extends object>({
    object,
    rules,
}: EvolveArgumentsType<Source>): KeyedCopyType<Source, Source> {
    return applyRules(object, rules, 0) as KeyedCopyType<Source, Source>;
}

/** Applies one level of rules to one level of the object. */
function applyRules(object: object, rules: object, depth: number): object {
    const byKey = new Map<string, unknown>(Object.entries(rules));

    return Object.fromEntries(
        Object.entries(object).map(([key, value]) => {
            const rule = byKey.get(key);
            if (typeof rule === "function") {
                return [key, (rule as (input: unknown) => unknown)(value)];
            }

            if (rule && depth < maxDepth && isPlainObject(value)) {
                return [key, applyRules(value, rule, depth + 1)];
            }

            return [key, value];
        }),
    );
}
