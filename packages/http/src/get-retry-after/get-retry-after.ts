import type { GetRetryAfterArgumentsType } from "./get-retry-after.type.js";

/** An HTTP date as servers send it, such as `Sun, 06 Nov 1994 08:49:37 GMT`. */
const httpDate =
    /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;

/**
 * Reads a `Retry-After` value as the milliseconds to wait.
 *
 * The value is a number of seconds or an HTTP date in the IMF-fixdate form; a
 * date that has passed is `0`. Other text, such as a negative number, gives
 * `undefined`. Nothing throws.
 *
 * @example
 * getRetryAfter("120") // 120000
 * getRetryAfter({
 *     value: "Sun, 06 Nov 1994 08:49:37 GMT",
 *     now: Date.UTC(1994, 10, 6, 8, 49, 0),
 * }) // 37000
 * getRetryAfter("soon") // undefined
 * @see {@link getRateLimitReset} Also reads the rate-limit headers.
 */
export function getRetryAfter(
    input: string | GetRetryAfterArgumentsType,
): number | undefined {
    const value = typeof input === "string" ? input : input.value;
    const now = typeof input === "string" ? undefined : input.now;
    const text = value.trim();

    if (/^\d+(?:\.\d+)?$/.test(text)) {
        const milliseconds = Math.round(Number(text) * 1000);
        return Number.isFinite(milliseconds) ? milliseconds : undefined;
    }

    if (!httpDate.test(text)) return undefined;
    const wait = Date.parse(text) - (now ?? Date.now());
    return Number.isFinite(wait) ? Math.max(0, wait) : undefined;
}
