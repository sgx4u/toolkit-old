import { toMaximum } from "../utils/count.util.js";
import { toDelay } from "../utils/delay.util.js";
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
 * its own count. A `limit` or `maximumKeys` below 1, or `NaN`, is `1`, and a
 * negative or `NaN` cost is `0`.
 *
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
    const maximumUse = toMaximum(limit);
    const window = toDelay(interval);
    const generationSize = Math.ceil(toMaximum(maximumKeys) / 2);
    // Two generations: a key moves to the current one when it is used, and the
    // older one is dropped as a whole. That needs no timer and no search.
    let current = new Map<string, UsageType>();
    let older = new Map<string, UsageType>();
    let startedAt = performance.now();

    /** Drops the older keys when they are out of the window or too many. */
    function forgetOldKeys(now: number): void {
        if (now - startedAt < window && current.size < generationSize) return;

        older = current;
        current = new Map();
        startedAt = now;
    }

    return {
        consume({ key, cost = 1 }) {
            const now = performance.now();
            const amount = cost > 0 ? cost : 0;
            const usage = (current.get(key) ?? older.get(key) ?? []).filter(
                ({ time }) => time > now - window,
            );
            const used = usage.reduce((sum, entry) => sum + entry.cost, 0);
            const remaining = maximumUse - used;
            if (amount > remaining) {
                return {
                    isAllowed: false,
                    remaining,
                    retryAfter: getRetryAfter({
                        usage,
                        missing: amount - remaining,
                        now: now - window,
                    }),
                };
            }

            if (amount > 0) {
                usage.push({ time: now, cost: amount });
                if (!current.has(key)) forgetOldKeys(now);
                current.set(key, usage);
            }

            return {
                isAllowed: true,
                remaining: remaining - amount,
                retryAfter: 0,
            };
        },
        reset: (key) => {
            current.delete(key);
            older.delete(key);
        },
    };
}

/** Milliseconds until uses worth `missing` have left the window, whose start is `now`. */
function getRetryAfter({
    usage,
    missing,
    now,
}: {
    usage: UsageType;
    missing: number;
    now: number;
}): number {
    let freed = 0;
    for (const { time, cost } of usage) {
        freed += cost;
        if (freed >= missing) return Math.ceil(time - now);
    }

    return Number.POSITIVE_INFINITY;
}
