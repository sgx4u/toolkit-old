import { isPlainObject } from "../is-plain-object/is-plain-object.js";

/**
 * Freezes a plain object or array and every plain object and array inside it.
 *
 * The value itself is frozen and returned, not a copy. Other values, such as a `Map`, a `Date` or
 * a class instance (also one given as `value`), are left as they are, and so is what they hold.
 *
 * @example
 * Object.isFrozen(freezeDeep({ a: { b: 1 } }).a);
 * // true
 */
export function freezeDeep<Value>(value: Value): Readonly<Value> {
    const pending: unknown[] = [value];
    const seen = new Set<unknown>();
    while (pending.length > 0) {
        const node = pending.pop();
        if (seen.has(node) || !(Array.isArray(node) || isPlainObject(node))) {
            continue;
        }

        seen.add(node);
        Object.freeze(node);
        for (const child of Object.values(node)) pending.push(child);
    }

    return value;
}
