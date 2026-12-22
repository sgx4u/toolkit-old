/**
 * Writes `value` as text. A value whose `toString` throws becomes
 * `"undefined"`.
 *
 * @example
 * safeString(1) // "1"
 */
export function safeString(value: unknown): string {
    try {
        return String(value);
    } catch {
        return "undefined";
    }
}

/**
 * Writes `value` as JSON. A value JSON cannot encode becomes `"undefined"`.
 *
 * @example
 * safeJson({ a: 1 }) // '{"a":1}'
 */
export function safeJson(value: unknown): string {
    try {
        const json = JSON.stringify(value);
        return json === undefined ? "undefined" : json;
    } catch {
        return "undefined";
    }
}

/**
 * Reads `value` as a number. A value that cannot be converted is `NaN`.
 *
 * @example
 * safeNumber("1.5") // 1.5
 */
export function safeNumber(value: unknown): number {
    try {
        return Number(value);
    } catch {
        return Number.NaN;
    }
}
