/** Error codes of a connection that failed or broke, in Node and Bun. */
const networkCodes = new Set([
    "EADDRNOTAVAIL",
    "EAI_AGAIN",
    "ECONNABORTED",
    "ECONNREFUSED",
    "ECONNRESET",
    "EHOSTDOWN",
    "EHOSTUNREACH",
    "ENETDOWN",
    "ENETUNREACH",
    "ENOTFOUND",
    "EPIPE",
    "ETIMEDOUT",
    "UND_ERR_BODY_TIMEOUT",
    "UND_ERR_CONNECT_TIMEOUT",
    "UND_ERR_HEADERS_TIMEOUT",
    "UND_ERR_SOCKET",
    "ConnectionClosed",
    "ConnectionRefused",
    "FailedToOpenSocket",
]);

/**
 * The whole messages of a `TypeError` that a failed `fetch` throws in Chrome,
 * Firefox, Safari, Cloudflare Workers and React Native, and the start of
 * Deno's.
 */
const networkMessages = [
    /^Failed to fetch(?: \([^)]*\))?$/,
    /^NetworkError when attempting to fetch resource\.?$/,
    /^Load failed(?: \([^)]*\))?$/,
    /^The network connection was lost\.$/,
    /^The Internet connection appears to be offline\.$/,
    /^A server with the specified hostname could not be found\.$/,
    /^Could not connect to the server\.$/,
    /^The request timed out\.$/,
    /^Network connection lost\.?$/,
    /^Network request failed$/,
    /^error sending request\b/,
    /^error reading a body from connection\b/,
];

/**
 * Tells whether a thrown value is a failed connection of `fetch`, which a
 * caller may retry.
 *
 * It knows the errors of Node, Deno, Bun, Chrome, Firefox, Safari, Cloudflare
 * Workers and React Native: a name that does not resolve, a refused or broken
 * connection, and being offline. An abort, a timeout of
 * `AbortSignal.timeout`, a bad URL and an HTTP error status give `false`, and
 * so does a bad certificate in Node, Bun and Deno, which name the reason. A
 * browser gives the same error for a bad certificate or a CORS refusal as for
 * a lost connection, so those give `true` there. Any error with a network
 * code, such as `ECONNRESET` of Node's other network calls, is one too.
 * Nothing throws.
 *
 * @example
 * isNetworkError(new TypeError("Failed to fetch")) // true
 * isNetworkError(new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } })) // true
 * isNetworkError(new TypeError("x is not a function")) // false
 * @see {@link isRetryableStatus} Answers for a status.
 * @see {@link isIdempotentMethod} Tells whether a request may be repeated.
 */
export function isNetworkError(error: unknown): boolean {
    if (typeof error !== "object" || error === null) return false;
    const { name, message, cause } = error as Partial<Error>;
    if (hasNetworkCode(error)) return true;
    if (name !== "TypeError" || typeof message !== "string") return false;

    // Node names the reason in `cause`; a bad URL or port has no code there.
    if (message === "fetch failed" || message === "terminated") {
        return cause === undefined
            ? message === "fetch failed"
            : hasNetworkCode(cause);
    }

    // Deno names a bad certificate in the message of a failed request.
    if (message.includes("invalid peer certificate")) return false;

    return networkMessages.some((pattern) => pattern.test(message));
}

/** Whether a value, or an error gathered in it, has a network error code. */
function hasNetworkCode(value: unknown): boolean {
    if (typeof value !== "object" || value === null) return false;
    const { code, errors } = value as { code?: unknown; errors?: unknown };
    if (typeof code === "string" && networkCodes.has(code)) return true;

    return (
        Array.isArray(errors) &&
        errors.some((inner) =>
            networkCodes.has((inner as { code?: string } | null)?.code ?? ""),
        )
    );
}
