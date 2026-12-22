import { assertCount, assertInterval } from "../utils/count.util.js";
import type {
    CreateRateLimiterArgumentsType,
    RateLimiterType,
} from "./create-rate-limiter.type.js";

/** What one key used, oldest first. */
type UsageType = { time: number; cost: number }[];

/**
 * Returns a limiter that answers at once whether a key may do something now.
 *
 * Use it on the receiving side: sign-in attempts per address, messages per
 * user, calls per API key. A key can use `limit` within any window of
 * `interval` milliseconds, so there is no moment at which twice the limit gets
 * through. A refused request costs nothing. Idle keys are forgotten without a
 * timer. It counts inside one process only, so behind several servers each has
 * its own count. A negative or `NaN` cost is `0`.
 *
 * @throws {@link RangeError} When `limit` or `maximumKeys` is not a positive integer or `Infinity`, or when `interval` is not above 0.
 * @example
 * const signIns = createRateLimiter({ limit: 5, interval: 60_000 });
 * signIns.consume({ key: "203.0.113.7" }) // { isAllowed: true, remaining: 4, retryAfter: 0 }
 * @see {@link createLimiter} Queues work of your own until it may start.
 */
export function createRateLimiter({
    limit,
    interval,
    maximumKeys = 100_000,
}: CreateRateLimiterArgumentsType): RateLimiterType {
    assertCount({
        functionName: "createRateLimiter",
        name: "limit",
        value: limit,
    });
    assertCount({
        functionName: "createRateLimiter",
        name: "maximumKeys",
        value: maximumKeys,
    });
    assertInterval({ functionName: "createRateLimiter", value: interval });

    const generationSize = Math.max(1, Math.floor(maximumKeys / 2));
    // Two generations: a key moves to the current one when it is used, and the
    // older one is dropped as a whole. That needs no timer and no search.
    let current = new Map<string, UsageType>();
    let older = new Map<string, UsageType>();
    let startedAt = performance.now();

    /** Drops the older keys when they are out of the window or too many. */
    function forgetOldKeys(now: number): void {
        if (now - startedAt < interval && current.size < generationSize) return;

        older = current;
        current = new Map();
        startedAt = now;
    }

    return {
        consume({ key, cost = 1 }) {
            const now = performance.now();
            const amount = cost > 0 ? cost : 0;
            const usage = (current.get(key) ?? older.get(key) ?? []).filter(
                ({ time }) => time > now - interval,
            );
            const used = usage.reduce((sum, entry) => sum + entry.cost, 0);
            const remaining = limit - used;
            // Fractions such as 20 times 0.05 add up to just above their sum.
            if (used + amount > limit * (1 + 1e-9)) {
                return {
                    isAllowed: false,
                    remaining: Math.max(0, remaining),
                    retryAfter:
                        amount > limit
                            ? Number.POSITIVE_INFINITY
                            : getRetryAfter({
                                  usage,
                                  missing: amount - remaining,
                                  windowStart: now - interval,
                              }),
                };
            }

            if (amount > 0 && limit !== Number.POSITIVE_INFINITY) {
                usage.push({ time: now, cost: amount });
                if (!current.has(key)) forgetOldKeys(now);
                current.set(key, usage);
            }

            return {
                isAllowed: true,
                remaining: Math.max(0, remaining - amount),
                retryAfter: 0,
            };
        },
        reset: (key) => {
            current.delete(key);
            older.delete(key);
        },
    };
}

/** Milliseconds until uses worth `missing` have left the window. */
function getRetryAfter({
    usage,
    missing,
    windowStart,
}: {
    usage: UsageType;
    missing: number;
    windowStart: number;
}): number {
    let freed = 0;
    let last = windowStart;
    for (const { time, cost } of usage) {
        freed += cost;
        last = time;
        if (freed >= missing) break;
    }

    // Rounding can leave `freed` just below `missing` after the last use.
    return Math.ceil(last - windowStart);
}
