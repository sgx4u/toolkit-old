export type CreateRateLimiterArgumentsType = {
    /** How much one key may use within any `interval`. */
    limit: number;
    /** The length in milliseconds of the window `limit` counts in. */
    interval: number;
    /**
     * About how many keys to remember. Past it, the keys used longest ago, up to half
     * of them, are forgotten and start again from zero.
     *
     * @defaultValue 100_000
     */
    maximumKeys?: number;
};

export type ConsumeArgumentsType = {
    /** Who asks: a user id, an IP address, an API key. */
    key: string;
    /**
     * How much this request counts.
     *
     * @defaultValue 1
     */
    cost?: number;
};

/** The answer to one request. */
export type RateLimitDecisionType = {
    /** Whether the request is within the limit. Only then it is counted. */
    isAllowed: boolean;
    /** How much the key can still use now. */
    remaining: number;
    /**
     * Milliseconds until the same request would be allowed: 0 when it is, and
     * `Infinity` when its cost is above the limit.
     */
    retryAfter: number;
};

/** Decides at once whether a request is within a limit. */
export type RateLimiterType = {
    /** Counts a request against its key, or refuses it. */
    consume: (consumeArguments: ConsumeArgumentsType) => RateLimitDecisionType;
    /** Forgets what a key has used, such as after a successful sign-in. */
    reset: (key: string) => void;
};
