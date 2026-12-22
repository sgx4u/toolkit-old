import { maximumDepth } from "../constants/depth.constant.js";
import type { JsonValueType } from "../types/json-value.type.js";

/**
 * Reports whether a value is JSON data, so writing and parsing it keeps it.
 *
 * `null`, booleans, strings, finite numbers, arrays and plain objects of these
 * pass. `undefined`, a function, a `BigInt`, `NaN`, a class instance such as a
 * `Date`, a cycle and nesting deeper than 500 do not.
 *
 * @example
 * isJsonValue({ a: [1, null] }); // true
 * isJsonValue({ a: undefined }); // false
 * @see {@link toJsonValue}
 */
export function isJsonValue(value: unknown): value is JsonValueType {
    return isJsonNode(value, new Set(), new Set());
}

/** Checks one node; `checked` holds shared nodes that have already passed. */
function isJsonNode(
    value: unknown,
    ancestors: Set<object>,
    checked: Set<object>,
): boolean {
    if (value === null) return true;
    if (typeof value === "string" || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value);
    if (typeof value !== "object") return false;
    if (checked.has(value)) return true;
    if (ancestors.has(value) || ancestors.size >= maximumDepth) return false;

    if (!Array.isArray(value)) {
        const prototype: unknown = Object.getPrototypeOf(value);
        if (prototype !== Object.prototype && prototype !== null) return false;
    }

    ancestors.add(value);
    const isValid = Object.values(value).every((item) =>
        isJsonNode(item, ancestors, checked),
    );
    ancestors.delete(value);
    if (isValid) checked.add(value);

    return isValid;
}
