/**
 * Says whether a value is a plain object: one written as `{}`, or made with `Object.create(null)`.
 *
 * Arrays, class instances, `Date`, `Map` and every primitive give `false`.
 *
 * @example
 * isPlainObject({ a: 1 });
 * // true
 *
 * @example
 * isPlainObject([1]);
 * // false
 *
 * @see {@link isEmptyObject}
 */
export function isPlainObject(
    value: unknown,
): value is Record<string, unknown> {
    if (typeof value !== "object" || value === null) return false;

    const prototype: unknown = Object.getPrototypeOf(value);

    return prototype === Object.prototype || prototype === null;
}
