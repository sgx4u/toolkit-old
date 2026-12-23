import { isErrorValue, readProperty } from "./value.util.js";

/** The most values one copy holds, so that a huge object cannot stall it. */
const maxValues = 100_000;

/** Parts of a key name that mark its value as secret. */
const secretKeyPattern =
    /password|passwd|passphrase|secret|authorization|cookie|credential|privatekey|(?:token|apikey|accesskey|sessionid|pwd)$/;

/** What one copy keeps track of. */
type CopyStateType = {
    maxDepth: number;
    includeStack: boolean;
    /** The objects above the one being copied, to find a cycle. */
    open: Set<object>;
    /** How many more values may be copied. */
    remaining: number;
};

/**
 * Copies any value into JSON-safe data. An error becomes its name, message,
 * code, cause, aggregated errors and own properties. A cycle becomes
 * `"[Circular]"`, what is too deep or too much becomes `"[Truncated]"`, and a
 * property with a secret-looking key is left out.
 *
 * @example
 * toJsonData({ size: 1n, password: "x" }) // { size: "1" }
 */
export function toJsonData(
    value: unknown,
    {
        maxDepth = 10,
        includeStack = false,
    }: { maxDepth?: number; includeStack?: boolean } = {},
): unknown {
    return copyValue(value, 0, {
        maxDepth,
        includeStack,
        open: new Set(),
        remaining: maxValues,
    });
}

/** Copies one value at a depth. `undefined` stands for a value JSON cannot hold. */
function copyValue(
    value: unknown,
    depth: number,
    state: CopyStateType,
): unknown {
    if (value === null || typeof value === "boolean") return value;
    if (typeof value === "string") return value;
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "bigint") return String(value);
    if (typeof value !== "object") return undefined;
    if (state.open.has(value)) return "[Circular]";
    if (depth > state.maxDepth || state.remaining <= 0) return "[Truncated]";

    state.open.add(value);
    try {
        return copyObject(value, depth, state);
    } catch {
        return "[Unreadable]";
    } finally {
        state.open.delete(value);
    }
}

/** Copies an array, an error or another object. */
function copyObject(
    value: object,
    depth: number,
    state: CopyStateType,
): unknown {
    if (isErrorValue(value)) return copyError(value, depth, state);
    if (Array.isArray(value) || value instanceof Set) {
        const list: unknown[] = [];
        for (const item of value) {
            if (state.remaining <= 0) {
                list.push("[Truncated]");
                break;
            }
            state.remaining -= 1;
            list.push(copyValue(item, depth + 1, state) ?? null);
        }
        return list;
    }

    const toJson = readProperty(value, "toJSON");
    if (typeof toJson === "function") {
        const own: unknown = toJson.call(value);
        // A `toJSON` that answers the object itself is not a cycle.
        if (own !== value) return copyValue(own, depth + 1, state);
    }

    return copyKeys({}, value, Object.keys(value), depth, state);
}

/** Copies an error: the parts that are not enumerable first, then the rest. */
function copyError(
    error: Error,
    depth: number,
    state: CopyStateType,
): Record<string, unknown> {
    const name = readProperty(error, "name");
    const message = readProperty(error, "message");
    const data: Record<string, unknown> = {
        name: typeof name === "string" ? name : "Error",
        message: typeof message === "string" ? message : "",
    };

    const stack = readProperty(error, "stack");
    if (state.includeStack && typeof stack === "string") data.stack = stack;
    const code = readProperty(error, "code");
    if (typeof code === "string" || typeof code === "number") data.code = code;

    const handled = new Set(["name", "message", "stack", "code"]);
    const keys = new Set(["cause", "errors", ...Object.keys(error)]);

    return copyKeys(
        data,
        error,
        [...keys].filter((key) => !handled.has(key)),
        depth,
        state,
    );
}

/** Copies the named properties into `target`, without the secret-looking ones. */
function copyKeys(
    target: Record<string, unknown>,
    source: object,
    keys: string[],
    depth: number,
    state: CopyStateType,
): Record<string, unknown> {
    for (const key of keys) {
        if (isSecretKey(key)) continue;
        if (state.remaining <= 0) break;
        state.remaining -= 1;
        const copy = copyValue(readProperty(source, key), depth + 1, state);
        if (copy === undefined) continue;
        // `defineProperty` keeps a `__proto__` key an ordinary property.
        Object.defineProperty(target, key, {
            value: copy,
            enumerable: true,
            writable: true,
            configurable: true,
        });
    }

    return target;
}

/** Whether a key name such as `apiKey` or `Set-Cookie` looks like a secret. */
function isSecretKey(key: string): boolean {
    return secretKeyPattern.test(key.toLowerCase().replace(/[-_]/g, ""));
}
