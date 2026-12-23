import { readProperty } from "../utils/value.util.js";

/** The deepest cause that is rebuilt, so that no data overflows the stack. */
const maxDepth = 500;

/** The most errors one call rebuilds, so that no data can stall it. */
const maxErrors = 10_000;

/** Keys that would change how the rebuilt error behaves. */
const skippedKeys = new Set([
    "__proto__",
    "constructor",
    "prototype",
    "toString",
    "valueOf",
]);

/**
 * The built-in classes a name is turned back into. The marks let a bundler
 * drop the map when `deserializeError` is not imported.
 */
const builtInClasses = /* @__PURE__ */ new Map<string, ErrorConstructor>(
    /* @__PURE__ */ [
        EvalError,
        RangeError,
        ReferenceError,
        SyntaxError,
        TypeError,
        URIError,
    ].map((ErrorClass) => [ErrorClass.name, ErrorClass]),
);

/**
 * Rebuilds an `Error` from the data `serializeError` writes, such as after
 * `JSON.parse`.
 *
 * Data without a text `name` and `message` gives `undefined`. A built-in name
 * such as `TypeError` gives that class, data with a list of `errors` gives an
 * `AggregateError`, and any other name an `Error` with that name. Causes and
 * aggregated errors are rebuilt too, up to 500 levels and 10,000 errors, and
 * what is beyond that or part of a cycle stays as the data it is. Other
 * properties are copied. A class of your own is not restored, although the `is`
 * guard of `createErrorClass` still knows its errors. Without a `stack` in the data the
 * stack is only the name and the message.
 *
 * @example
 * const error = deserializeError({ name: "TypeError", message: "Bad id" });
 * error instanceof TypeError // true
 *
 * @example
 * deserializeError({ message: "not one" }) // undefined
 *
 * @see {@link serializeError}
 */
export function deserializeError(data: unknown): Error | undefined {
    return rebuildError(data, { open: new Set(), remaining: maxErrors });
}

/** What one call keeps track of. */
type RebuildStateType = {
    /** The data of the errors above the one being rebuilt. */
    open: Set<unknown>;
    /** How many more errors may be rebuilt. */
    remaining: number;
};

/** One error from its data, or `undefined` when the data is not an error. */
function rebuildError(
    data: unknown,
    state: RebuildStateType,
): Error | undefined {
    const name = readProperty(data, "name");
    const message = readProperty(data, "message");
    if (typeof name !== "string" || typeof message !== "string") {
        return undefined;
    }

    state.remaining -= 1;
    state.open.add(data);
    const errors = readProperty(data, "errors");
    const error = createError(name, message, errors, state);
    setHidden(error, "stack", `${name}: ${message}`);
    for (const key of Object.keys(data as object)) {
        if (skippedKeys.has(key)) continue;
        const value = readProperty(data, key);
        // A list of errors is already rebuilt. Other `errors` are data.
        if (key === "errors" && Array.isArray(value)) continue;
        if (key === "stack" && typeof value === "string") {
            setHidden(error, key, value);
        } else if (key === "cause") {
            setHidden(error, key, rebuildValue(value, state));
        } else if (key !== "name" && key !== "message" && key !== "stack") {
            Object.defineProperty(error, key, {
                value,
                enumerable: true,
                writable: true,
                configurable: true,
            });
        }
    }
    state.open.delete(data);

    return error;
}

/** The empty error of the right class, with its name and message. */
function createError(
    name: string,
    message: string,
    errors: unknown,
    state: RebuildStateType,
): Error {
    const error = Array.isArray(errors)
        ? new AggregateError(
              errors.map((item) => rebuildValue(item, state)),
              message,
          )
        : new (builtInClasses.get(name) ?? Error)(message);
    if (error.name !== name) setHidden(error, "name", name);

    return error;
}

/** A nested error rebuilt, or the value as it is when it is no error. */
function rebuildValue(value: unknown, state: RebuildStateType): unknown {
    const isBeyond =
        state.open.size > maxDepth ||
        state.remaining <= 0 ||
        state.open.has(value);

    return isBeyond ? value : (rebuildError(value, state) ?? value);
}

/** Sets a property as the language does for its own: not enumerable. */
function setHidden(error: Error, key: string, value: unknown): void {
    Object.defineProperty(error, key, {
        value,
        enumerable: false,
        writable: true,
        configurable: true,
    });
}
