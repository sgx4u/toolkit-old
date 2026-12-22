type DetailType = {
    "@type"?: unknown;
    retryDelay?: unknown;
    violations?: unknown;
};

const retryInfo = "type.googleapis.com/google.rpc.RetryInfo";
const quotaFailure = "type.googleapis.com/google.rpc.QuotaFailure";

/**
 * Reads how long a Gemini error body asks to wait, in milliseconds.
 *
 * Gemini sends no rate limit headers; the delay is the `retryDelay` of a
 * `RetryInfo` detail, such as `"14s"`, in the parsed JSON body. A
 * `QuotaFailure` of a daily quota gives `undefined`, since a short wait does
 * not help. A body without a readable delay gives `undefined`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * getGeminiRetryDelay({
 *     error: {
 *         details: [
 *             { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "14s" },
 *         ],
 *     },
 * }) // 14000
 * getGeminiRetryDelay({}) // undefined
 */
export function getGeminiRetryDelay(body: unknown): number | undefined {
    const details = (body as { error?: { details?: unknown } } | null)?.error
        ?.details;
    if (!Array.isArray(details)) return undefined;

    let delay: number | undefined;
    for (const detail of details as (DetailType | null)[]) {
        if (detail?.["@type"] === quotaFailure && isDaily(detail.violations)) {
            return undefined;
        }
        if (detail?.["@type"] === retryInfo) {
            delay = readSeconds(detail.retryDelay) ?? delay;
        }
    }

    return delay;
}

/** Whether a quota violation is counted per day. */
function isDaily(violations: unknown): boolean {
    return (
        Array.isArray(violations) &&
        violations.some((violation) => {
            const id = (violation as { quotaId?: unknown } | null)?.quotaId;
            return typeof id === "string" && id.includes("PerDay");
        })
    );
}

/** Reads a protobuf duration such as `"14.5s"` as whole milliseconds. */
function readSeconds(value: unknown): number | undefined {
    if (typeof value !== "string" || !/^\d+(\.\d+)?s$/.test(value)) {
        return undefined;
    }

    return Math.round(Number(value.slice(0, -1)) * 1000);
}
