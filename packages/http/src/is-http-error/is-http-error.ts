import type { HttpError } from "../http-error/http-error.js";

/**
 * Tells whether a value is an `HttpError`, also one from another copy of the
 * package or another realm.
 *
 * It looks for the name `HttpError` with a number `status`, a text
 * `statusText` and an object `headers`, so it does not rely on `instanceof`.
 * Nothing throws.
 *
 * @example
 * isHttpError(new HttpError({ status: 404 })) // true
 * isHttpError(new Error("404")) // false
 * @see {@link HttpError} The error it looks for.
 */
export function isHttpError(value: unknown): value is HttpError {
    if (typeof value !== "object" || value === null) return false;
    const error = value as Partial<HttpError>;

    return (
        error.name === "HttpError" &&
        typeof error.status === "number" &&
        typeof error.statusText === "string" &&
        typeof error.headers === "object"
    );
}
