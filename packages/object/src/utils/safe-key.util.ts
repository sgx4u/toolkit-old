/**
 * Says whether `key` is `__proto__`, which a path, merge, unflatten or zip skips. A key such as
 * `constructor` is ordinary data, because writes go to own properties only.
 */
export function isUnsafeKey(key: PropertyKey): boolean {
    return key === "__proto__";
}

/** Creates an own property, so a `__proto__` key is data and not the prototype. */
export function defineKey(
    target: object,
    key: PropertyKey,
    value: unknown,
): void {
    Object.defineProperty(target, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}
