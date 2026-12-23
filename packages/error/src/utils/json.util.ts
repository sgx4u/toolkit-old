import { isErrorValue, readProperty } from "./value.util.js";

/** The most values one copy holds, so that a huge object cannot stall it. */
const maxValues = 100_000;

/** The keys that hold a stack trace, such as `componentStack` of React. */
const stackKeys = new Set(["stack", "stackTrace", "componentStack"]);

/** Parts of a key name that mark its value as secret. */
const secretKeyPattern =
    /password|passwd|passphrase|passcode|secret|authorization|cookie|credential|privatekey|connectionstring|(?:token|jwt|apikeys?|accesskey|sessionid|pwd)$|^auth$/;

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
 * code, cause, aggregated errors and own properties. A `Set` becomes a list, and
 * a `Map` an object, or a list of entries when a key is not text. A cycle becomes
 * `"[Circular]"`, what is too deep or too much becomes `"[Truncated]"`, and a
 * property with a secret-looking key is left out. `Headers` become an object.
 * Without `includeStack`, a text `stack`, `stackTrace` or `componentStack` is
 * left out when it holds a trace or belongs to an object with a text `message`
 * or `name`.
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
        return copyList(value, depth, state);
    }
    if (value instanceof Map) return copyMap(value, depth, state);
    if (value instanceof Headers) {
        return copyMap(new Map(value), depth, state);
    }

    const toJson = readProperty(value, "toJSON");
    if (typeof toJson === "function") {
        const own: unknown = toJson.call(value);
        // A `toJSON` that answers the object itself is not a cycle.
        if (own !== value) return copyValue(own, depth + 1, state);
    }

    return copyKeys({}, value, Object.keys(value), depth, state);
}

/** Copies the items of an array or a set. */
function copyList(
    items: Iterable<unknown>,
    depth: number,
    state: CopyStateType,
): unknown[] {
    const list: unknown[] = [];
    for (const item of items) {
        if (state.remaining <= 0) {
            list.push("[Truncated]");
            break;
        }
        state.remaining -= 1;
        list.push(copyValue(item, depth + 1, state) ?? null);
    }

    return list;
}

/** Copies a map: an object when every key is text, else a list of entries. */
function copyMap(
    map: Map<unknown, unknown>,
    depth: number,
    state: CopyStateType,
): unknown {
    const entries = [...map].filter(
        ([key]) => typeof key !== "string" || !isSecretKey(key),
    );
    if (!entries.every(([key]) => typeof key === "string")) {
        return copyList(entries, depth, state);
    }
    const object = Object.fromEntries(entries);

    return copyKeys({}, object, Object.keys(object), depth, state);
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
        const value = readProperty(source, key);
        // Such as the `cause` of an error that has none.
        if (value === undefined) continue;
        if (
            stackKeys.has(key) &&
            !state.includeStack &&
            isStack(source, value)
        ) {
            continue;
        }
        if (state.remaining <= 0) {
            // One mark says that this key and the ones after it are missing.
            setKey(target, key, "[Truncated]");
            break;
        }
        state.remaining -= 1;
        // The list of an `AggregateError` is no level of its own: each of its
        // errors is one level below, as a cause is.
        const isErrorList =
            key === "errors" && Array.isArray(value) && isErrorValue(source);
        const copy = copyValue(value, isErrorList ? depth : depth + 1, state);
        if (copy !== undefined) setKey(target, key, copy);
    }

    return target;
}

/**
 * Whether the value of a stack key is a stack trace: a text next to a text `message`
 * or `name`, of more than one line, or one frame such as `at run (a.js:1:2)` of
 * V8 or `run@a.js:1:2` of Firefox and Safari.
 */
function isStack(source: object, stack: unknown): boolean {
    if (typeof stack !== "string") return false;
    const line = stack.trim();

    return (
        typeof readProperty(source, "message") === "string" ||
        typeof readProperty(source, "name") === "string" ||
        line.includes("\n") ||
        (/^at |@/.test(line) &&
            /(?::\d+:\d+|\(<anonymous>|\(native|\[native code\])\)?$/.test(
                line,
            ))
    );
}

/** Adds a property. A `__proto__` key stays an ordinary property. */
function setKey(target: object, key: string, value: unknown): void {
    Object.defineProperty(target, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}

/** Whether a key name such as `apiKey` or `Set-Cookie` looks like a secret. */
function isSecretKey(key: string): boolean {
    return secretKeyPattern.test(key.toLowerCase().replace(/[-_]/g, ""));
}
