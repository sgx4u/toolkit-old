import { readPath } from "../utils/read-path.util.js";
import type { GetPathArgumentsType } from "./get-path.type.js";

/**
 * Reads the value at a path.
 *
 * Only own properties are followed, so `"toString"` is missing from `{}`. A missing path, an empty
 * path and an `undefined` value give `fallback`. The type parameter says what you expect to find;
 * it is not checked.
 *
 * @example
 * getPath({ object: { users: [{ name: "Ann" }] }, path: "users[0].name" });
 * // "Ann"
 *
 * @example
 * getPath({ object: {}, path: "a.b", fallback: 0 });
 * // 0
 *
 * @see {@link hasPath}
 * @see {@link setPath}
 * @see {@link matchesCondition}
 */
export function getPath<Value = unknown>({
    object,
    path,
    fallback,
}: GetPathArgumentsType<Value>): Value | undefined {
    const { value } = readPath(object, path);

    return value === undefined ? fallback : (value as Value);
}
