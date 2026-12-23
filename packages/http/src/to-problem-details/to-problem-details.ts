import { getStatusText } from "../get-status-text/get-status-text.js";
import type { HttpError } from "../http-error/http-error.js";
import { isHttpError } from "../is-http-error/is-http-error.js";
import type { ProblemDetailsType } from "./to-problem-details.type.js";

/**
 * Writes an error as an RFC 9457 problem details object, safe to send.
 *
 * An `HttpError` below 500 gives its `status`, its phrase as `title`, and its
 * message as `detail` when it says more than the status. The own fields of an
 * object in `details`, a class instance too, are added, and may replace all
 * but `status`; other `details`, such as a list or a `Map`, go in `errors`. An `HttpError` of 500 or more
 * gives only `status` and `title`, and any other value gives a plain 500, so
 * that no inner message reaches the client. Send it with the content type
 * `application/problem+json`. Nothing throws and nothing is mutated.
 *
 * @example
 * toProblemDetails(new HttpError({ status: 404, message: "No such user" }))
 * // { title: "Not Found", detail: "No such user", status: 404 }
 * toProblemDetails(new Error("password is wrong for db"))
 * // { title: "Internal Server Error", status: 500 }
 * @see {@link parseProblemDetails} Reads one.
 * @see {@link HttpError} The error to throw.
 */
export function toProblemDetails(error: unknown): ProblemDetailsType {
    if (!isHttpError(error)) {
        return { title: "Internal Server Error", status: 500 };
    }

    const title = error.statusText || getStatusText(error.status);
    const head = title === undefined ? {} : { title };
    if (error.status >= 500) return { ...head, status: error.status };

    const isDefault =
        error.message === `${error.status} ${error.statusText}`.trim();

    return {
        ...head,
        ...(isDefault || error.message === "" ? {} : { detail: error.message }),
        ...readExtensions(error),
        status: error.status,
    };
}

/** The members that the details of an error add. */
function readExtensions({ details }: HttpError): Record<string, unknown> {
    if (details === undefined || details === null) return {};

    return Object.prototype.toString.call(details) === "[object Object]"
        ? (details as Record<string, unknown>)
        : { errors: details };
}
