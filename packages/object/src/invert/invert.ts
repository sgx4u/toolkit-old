/**
 * Swaps the keys and values of an object.
 *
 * When two keys have the same value, the later key wins. Use `invertBy` to keep every key.
 *
 * @example
 * invert({ a: "x", b: "y" });
 * // { x: "a", y: "b" }
 *
 * @see {@link invertBy}
 */
export function invert(
    object: Readonly<Record<string, string | number>>,
): Record<string, string> {
    return Object.fromEntries(
        Object.entries(object).map(([key, value]) => [value, key]),
    );
}
