import { toJsonData } from "./json.util.js";

/** The longest description of a value, in characters. */
const maxLength = 1000;

/**
 * Writes any value as short text for an error message: a string as it is, an
 * object as JSON without its secret-looking keys.
 *
 * @example
 * describeValue({ id: 1 }) // '{"id":1}'
 */
export function describeValue(value: unknown): string {
    const text = writeValue(value);

    return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

/** The whole description of a value. */
function writeValue(value: unknown): string {
    if (typeof value === "string") return value;
    if (typeof value === "function") return "function";
    if (typeof value !== "object" || value === null) return String(value);

    return JSON.stringify(toJsonData(value)) ?? "undefined";
}
