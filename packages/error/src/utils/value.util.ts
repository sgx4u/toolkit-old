/**
 * Tells whether a value is an error, also one from another realm, such as an
 * iframe or a `vm` context.
 *
 * @example
 * isErrorValue(new TypeError("x")) // true
 */
export function isErrorValue(value: unknown): value is Error {
    try {
        return (
            value instanceof Error ||
            Object.prototype.toString.call(value) === "[object Error]"
        );
    } catch {
        // A revoked proxy throws on any look at it.
        return false;
    }
}

/**
 * Reads a property of any value, and gives `undefined` when there is none or
 * when reading it throws.
 *
 * @example
 * readProperty(null, "code") // undefined
 */
export function readProperty(value: unknown, key: string): unknown {
    if (value === null || value === undefined) return undefined;
    try {
        return (value as Record<string, unknown>)[key];
    } catch {
        return undefined;
    }
}
