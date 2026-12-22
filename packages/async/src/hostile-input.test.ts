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
const hostileArguments: Record<string, object> = {
    createLimiter: { concurrency: hugeCount, limit: hugeCount },
    getBackoffDelay: { attempt: hugeCount },
    retry: {
        run: () => Promise.reject(new Error("down")),
        maximumAttempts: hugeCount,
        baseDelay: 0,
    },
    withTimeout: { run: async () => 1, timeout: hugeCount },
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

        await Promise.resolve(call(hostileArguments[name])).catch(
            () => undefined,
        );

        expect(performance.now() - started).toBeLessThan(timeLimitMs);
    });
});
