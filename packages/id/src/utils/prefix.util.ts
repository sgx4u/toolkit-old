/**
 * Reports whether text can be the prefix of an id: letters and digits, with
 * single underscores between them.
 *
 * @example
 * isIdPrefix("order_item") // true
 * isIdPrefix("order_") // false
 */
export function isIdPrefix(text: string): boolean {
    return (
        /^[0-9A-Za-z_]+$/.test(text) &&
        !text.startsWith("_") &&
        !text.endsWith("_") &&
        !text.includes("__")
    );
}
