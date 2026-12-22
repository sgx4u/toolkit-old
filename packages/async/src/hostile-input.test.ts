import { describe, expect, it } from "vitest";
import * as asyncPackage from "./index.js";

/**
 * The most one call may take. No export reads text, so the hostile input
 * here is a count far past any real one: a loop that follows it unbounded
 * takes much longer than this.
 */
const timeLimitMs = 2000;
const hugeCount = 1e12;

/** One hostile argument for each export, keyed by its name. */
const hostileArguments: Record<string, unknown> = {
    chunkAsyncIterable: {
        source: [1],
        size: hugeCount,
        maximumWait: hugeCount,
    },
    createBatcher: { loadMany: async () => [], maximumSize: hugeCount },
    createKeyedMutex: undefined,
    createLatestRunner: { run: async () => 1 },
    createLimiter: { concurrency: hugeCount, limit: hugeCount },
    createMutex: undefined,
    createQueue: { concurrency: hugeCount },
    createRateLimiter: { limit: hugeCount, interval: hugeCount },
    createSemaphore: { permits: hugeCount },
    getBackoffDelay: { attempt: hugeCount },
    isAbortError: { name: "x".repeat(1_000_000) },
    isTimeoutError: { name: "x".repeat(1_000_000) },
    iteratePages: {
        getPage: async () => ({}),
        getNextCursor: () => "same",
        maximumPages: hugeCount,
    },
    mapAsyncIterable: {
        source: Array.from({ length: 10_000 }, (_, index) => index),
        mapper: (item: number) => item,
        concurrency: hugeCount,
    },
    mergeAsyncIterables: Array.from({ length: 1000 }, () => [1]),
    onAbort: {
        signal: new AbortController().signal,
        listener: () => undefined,
    },
    poll: { run: () => true, maximumAttempts: hugeCount },
    raceWithSignal: {
        promise: new Promise(() => undefined),
        signal: AbortSignal.abort(),
    },
    resolveObject: Object.fromEntries(
        Array.from({ length: 10_000 }, (_, index) => [`key ${index}`, index]),
    ),
    retry: {
        run: () => Promise.reject(new Error("down")),
        maximumAttempts: hugeCount,
        baseDelay: 0,
    },
    sleep: { duration: hugeCount, signal: AbortSignal.abort() },
    timeoutAsyncIterable: { source: [1], idleTimeout: hugeCount },
    toAsyncIterable: Array.from({ length: 10_000 }, () => 1),
    withTimeout: { run: async () => 1, timeout: hugeCount },
    yieldToEventLoop: undefined,
};

const functionNames = Object.entries(asyncPackage)
    .filter(([, value]) => typeof value === "function")
    .map(([name]) => name)
    .sort();

describe("hostile input", () => {
    it.each(functionNames)("%s finishes a huge count", async (name) => {
        const call = (
            asyncPackage as unknown as Record<
                string,
                (argument: unknown) => unknown
            >
        )[name]!;
        const started = performance.now();

        try {
            const result = await call(hostileArguments[name]);
            if (Symbol.asyncIterator in Object(result)) {
                for await (const item of result as AsyncIterable<unknown>) {
                    expect(item).toBeDefined();
                }
            }
        } catch {
            // Only the time matters here.
        }

        expect(performance.now() - started).toBeLessThan(timeLimitMs);
    });
});
