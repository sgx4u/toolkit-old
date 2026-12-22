import type { InvertByArgumentsType } from "./invert-by.type.js";

/**
 * Lists the keys of an object under the value each one holds.
 *
 * Keys keep their order inside a group. Without `toKey`, a value is grouped by its text.
 *
 * @example
 * invertBy({ object: { ann: "admin", bob: "user", cy: "admin" } });
 * // { admin: ["ann", "cy"], user: ["bob"] }
 *
 * @see {@link invert}
 */
export function invertBy<Value>({
    object,
    toKey = String,
}: InvertByArgumentsType<Value>): Record<string, string[]> {
    const groups = new Map<string, string[]>();
    for (const [key, value] of Object.entries(object)) {
        const group = toKey(value);
        const keys = groups.get(group);
        if (keys === undefined) groups.set(group, [key]);
        else keys.push(key);
    }

    return Object.fromEntries(groups);
}
