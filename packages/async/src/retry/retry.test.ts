import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { retry } from "./retry.js";

/** A `run` that fails until the given attempt. */
function failUntil(success: number) {
    return vi.fn(async ({ attempt }: { attempt: number }) => {
        if (attempt < success) throw new Error(`failed ${attempt}`);
        return "done";
    });
}

describe("retry", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("resolves with the first value", async () => {
        await expect(
            retry({ run: async ({ attempt }) => attempt }),
        ).resolves.toBe(1);
    });

    it("retries with a growing delay until it works", async () => {
        const onRetry = vi.fn();
        const run = failUntil(3);
        const result = retry({ run, onRetry, baseDelay: 10, jitter: "none" });

        await vi.runAllTimersAsync();

        await expect(result).resolves.toBe("done");
        expect(onRetry.mock.calls.map(([event]) => event.delay)).toEqual([
            10, 20,
        ]);
    });

    it.each([
        [undefined, 3],
        [5, 5],
        [1, 1],
        [Number.POSITIVE_INFINITY, 1000],
    ])(
        "with maximumAttempts %s calls run %d times and keeps its error",
        async (maximumAttempts, calls) => {
            const error = new Error("down");
            const run = vi.fn(() => Promise.reject(error));
            const result = retry({
                run,
                baseDelay: 0,
                ...(maximumAttempts === undefined ? {} : { maximumAttempts }),
            });

            await expect(result).rejects.toBe(error);
            expect(run).toHaveBeenCalledTimes(calls);
        },
    );

    it.each([0, -1, 1.5, Number.NaN])(
        "throws for maximumAttempts %s",
        async (maximumAttempts) => {
            await expect(
                retry({ run: async () => 1, maximumAttempts }),
            ).rejects.toThrow(
                new RangeError(
                    `retry: maximumAttempts must be a positive integer or Infinity, received ${maximumAttempts}`,
                ),
            );
        },
    );

    it.each([
        ["pending", () => new Promise<boolean>(() => undefined)],
        ["false", async () => false],
    ])(
        "rejects with the reason when the signal aborts while shouldRetry is %s",
        async (_name, answer) => {
            const controller = new AbortController();
            const result = retry({
                run: failUntil(9),
                shouldRetry: () => {
                    controller.abort("stopped");
                    return answer();
                },
                signal: controller.signal,
            });

            await expect(result).rejects.toBe("stopped");
        },
    );

    it("stops when shouldRetry says no", async () => {
        const run = failUntil(9);
        const shouldRetry = vi.fn(async () => false);

        await expect(retry({ run, shouldRetry })).rejects.toThrow("failed 1");
        expect(shouldRetry).toHaveBeenCalledWith(expect.any(Error), 1);
        expect(run).toHaveBeenCalledTimes(1);
    });

    it("lets getDelay replace the backoff delay", async () => {
        const onRetry = vi.fn();
        const getDelay = vi.fn((_error: unknown, attempt: number) =>
            attempt === 1 ? 60_000 : undefined,
        );
        const result = retry({
            run: failUntil(3),
            getDelay,
            onRetry,
            jitter: "none",
        });

        await vi.runAllTimersAsync();

        await expect(result).resolves.toBe("done");
        expect(onRetry.mock.calls.map(([event]) => event.delay)).toEqual([
            60_000, 1000,
        ]);
    });

    it("rejects with the abort reason during a wait and clears it", async () => {
        const controller = new AbortController();
        const run = failUntil(9);
        const result = retry({ run, signal: controller.signal });
        const rejected = expect(result).rejects.toBe("stop");

        await vi.advanceTimersByTimeAsync(0);
        controller.abort("stop");

        await rejected;
        expect(vi.getTimerCount()).toBe(0);
        expect(run).toHaveBeenCalledTimes(1);
    });

    it("rejects with the abort reason while run is working", async () => {
        const controller = new AbortController();
        const result = retry({
            run: () => new Promise<never>(() => undefined),
            signal: controller.signal,
        });
        controller.abort("stop");

        await expect(result).rejects.toBe("stop");
    });

    it("does not call run for an aborted signal", async () => {
        const run = failUntil(1);
        const result = retry({ run, signal: AbortSignal.abort("stop") });

        await expect(result).rejects.toBe("stop");
        expect(run).not.toHaveBeenCalled();
    });
});
