/** Marks a place that a pointer does not reach, or an edit that cannot apply. */
export const missing: unique symbol = Symbol("missing");

/** Returns the own item or property one token names, or `missing`. */
export function readChild(node: unknown, token: string): unknown {
    if (node === null || typeof node !== "object" || token === "__proto__") {
        return missing;
    }

    if (Array.isArray(node) && !/^(0|[1-9]\d*)$/.test(token)) return missing;

    return Object.hasOwn(node, token)
        ? (node as Record<string, unknown>)[token]
        : missing;
}
