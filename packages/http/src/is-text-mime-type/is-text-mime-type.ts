import { parseContentType } from "../parse-content-type/parse-content-type.js";

/** Types outside `text/` whose bytes are text. */
const textApplicationTypes = new Set([
    "application/ecmascript",
    "application/graphql",
    "application/javascript",
    "application/json",
    "application/jsonl",
    "application/sql",
    "application/toml",
    "application/x-javascript",
    "application/x-ndjson",
    "application/x-sh",
    "application/x-www-form-urlencoded",
    "application/x-yaml",
    "application/xml",
    "application/yaml",
]);

/**
 * Tells whether a media type is text, so a body of it can be read as a string.
 *
 * Every `text/` type is, and so are JSON, XML, JavaScript, YAML, form data and
 * every `+json`, `+xml` or `+yaml` type, such as `image/svg+xml`. Parameters
 * and case do not matter. Text that is not a media type gives `false`. Nothing
 * throws.
 *
 * @example
 * isTextMimeType("image/svg+xml") // true
 * isTextMimeType("application/pdf") // false
 * @see {@link isJsonMimeType} Tells whether a type holds JSON.
 * @see {@link getMimeCategory} Returns the group of a type.
 */
export function isTextMimeType(mimeType: string): boolean {
    const parsed = parseContentType(mimeType);
    if (parsed === undefined) return false;

    return (
        parsed.type === "text" ||
        textApplicationTypes.has(parsed.mediaType) ||
        ["json", "xml", "yaml"].includes(parsed.suffix ?? "")
    );
}
