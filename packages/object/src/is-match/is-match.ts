import { maxDepth } from "../constants/limit.constant.js";
import { isEqual } from "../is-equal/is-equal.js";
import { isPlainObject } from "../is-plain-object/is-plain-object.js";
import type { IsMatchArgumentsType } from "./is-match.type.js";

/**
 * Says whether an object contains everything another one has.
 *
 * Plain objects are matched key by key and may hold more keys. Arrays must have the same length,
 * with each item matching; an empty slot in a pattern array asks for nothing. Other values are compared as `isEqual` does. Data nested deeper than
 * 500 levels gives `false`. Symbol keys of
 * `source` are ignored, and a class instance as `source` matches only itself.
 *
 * @example
 * isMatch({ object: { id: 1, user: { name: "Ann", age: 30 } }, source: { user: { age: 30 } } });
 * // true
 *
 * @see {@link isEqual}
 * @see {@link matchesCondition}
 */
export function isMatch({ object, source }: IsMatchArgumentsType): boolean {
    return matches(object, source, 0);
}

/** Says whether `value` contains `pattern`. */
function matches(value: unknown, pattern: unknown, depth: number): boolean {
    if (depth >= maxDepth) return false;

    if (Array.isArray(pattern)) {
        return (
            Array.isArray(value) &&
            value.length === pattern.length &&
            pattern.every((item, index) =>
                matches(value[index], item, depth + 1),
            )
        );
    }

    if (!isPlainObject(pattern)) {
        return isEqual({ first: value, second: pattern });
    }

    return (
        typeof value === "object" &&
        value !== null &&
        Object.entries(pattern).every(
            ([key, item]) =>
                Object.hasOwn(value, key) &&
                matches(
                    (value as Record<string, unknown>)[key],
                    item,
                    depth + 1,
                ),
        )
    );
}
