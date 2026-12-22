import { maximumDepth } from "../constants/depth.constant.js";

/** Reports whether a JSON value is an object, not an array or `null`. */
export function isObjectValue(
    value: unknown,
): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Lists the keys JSON would write for an object, without `__proto__`. */
export function listKeys(value: Record<string, unknown>): string[] {
    return Object.keys(value).filter(
        (key) => key !== "__proto__" && value[key] !== undefined,
    );
}

/** Compares two JSON values; key order does not matter. */
export function isEqualJson(
    first: unknown,
    second: unknown,
    depth = 0,
): boolean {
    if (first === second) return true;
    if (depth >= maximumDepth) return false;

    if (Array.isArray(first) && Array.isArray(second)) {
        return (
            first.length === second.length &&
            first.every((item, i) => isEqualJson(item, second[i], depth + 1))
        );
    }

    if (!isObjectValue(first) || !isObjectValue(second)) return false;

    const keys = listKeys(first);
    return (
        keys.length === listKeys(second).length &&
        keys.every(
            (key) =>
                Object.hasOwn(second, key) &&
                isEqualJson(first[key], second[key], depth + 1),
        )
    );
}
