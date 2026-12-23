import { describeValue } from "../utils/describe.util.js";
import { isErrorValue, readProperty } from "../utils/value.util.js";

/**
 * Returns a readable message for any thrown value or error body of an API.
 *
 * An error gives its `message`, or its `name` when the message is empty. An
 * object is read for `message` (a text, or a list of texts joined with `"; "`),
 * then `error` as a text, then `error.message`, then `detail` and `title` of
 * problem details, then `errors[0].message` of a GraphQL answer. A text is
 * returned whole. Anything else is written as text, an object as JSON without
 * its secret-looking keys and stack traces, cut after 1000 characters with `…`. Empty text
 * gives `"Unknown error"`. Nothing throws. A message is not scanned for
 * secrets.
 *
 * @example
 * getErrorMessage({ error: { message: "Token expired" } }) // "Token expired"
 *
 * @example
 * getErrorMessage({ message: ["name is required", "age is too low"] })
 * // "name is required; age is too low"
 *
 * @see {@link toError}
 */
export function getErrorMessage(value: unknown): string {
    if (isErrorValue(value)) {
        return (
            readText(readProperty(value, "message")) ??
            readText(readProperty(value, "name")) ??
            "Unknown error"
        );
    }

    const text =
        typeof value === "string"
            ? value
            : (readBodyMessage(value) ?? describeValue(value));

    return text || "Unknown error";
}

/** The message of an API error body, or `undefined` when it has none. */
function readBodyMessage(value: unknown): string | undefined {
    const message = readProperty(value, "message");
    const error = readProperty(value, "error");

    return (
        readText(message) ??
        readTextList(message) ??
        readText(error) ??
        readText(readProperty(error, "message")) ??
        readText(readProperty(value, "detail")) ??
        readText(readProperty(value, "title")) ??
        readText(
            readProperty(
                readProperty(readProperty(value, "errors"), "0"),
                "message",
            ),
        )
    );
}

/** A text that is not empty, or `undefined`. */
function readText(value: unknown): string | undefined {
    return typeof value === "string" && value !== "" ? value : undefined;
}

/** A list of texts joined into one, or `undefined` for anything else. */
function readTextList(value: unknown): string | undefined {
    try {
        return Array.isArray(value) &&
            value.every((item) => typeof item === "string")
            ? readText(value.join("; "))
            : undefined;
    } catch {
        return undefined;
    }
}
