import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLimiter } from "./create-limiter.js";

/** A task that takes `duration` ms and records when it started. */
function task(started: number[], id: number, duration = 100) {
    return {
        run: () => {
            started.push(id);
            return new Promise<number>((resolve) => {
                setTimeout(() => resolve(id), duration);
            });
        },
    };
}

describe("createLimiter", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("resolves every task with its result", async () => {
        const limiter = createLimiter({ concurrency: 2 });
        await expect(
            Promise.all(
                [1, 2, 3].map((id) => limiter({ run: async () => id })),
            ),
        ).resolves.toEqual([1, 2, 3]);
    });

    it("runs at most concurrency tasks, in order", async () => {
        const limiter = createLimiter({ concurrency: 2 });
        const started: number[] = [];
        const results = Promise.all(
            [1, 2, 3, 4].map((id) => limiter(task(started, id))),
        );

        await vi.advanceTimersByTimeAsync(0);
        expect(started).toEqual([1, 2]);
        await vi.advanceTimersByTimeAsync(100);
        expect(started).toEqual([1, 2, 3, 4]);
        await vi.advanceTimersByTimeAsync(100);
        await expect(results).resolves.toEqual([1, 2, 3, 4]);
    });

    it("starts at most limit tasks in an interval", async () => {
        const limiter = createLimiter({ limit: 2, interval: 500 });
        const started: number[] = [];
        for (const id of [1, 2, 3, 4, 5]) void limiter(task(started, id, 1));

        await vi.advanceTimersByTimeAsync(499);
        expect(started).toEqual([1, 2]);
        await vi.advanceTimersByTimeAsync(1);
        expect(started).toEqual([1, 2, 3, 4]);
        await vi.advanceTimersByTimeAsync(501);
        expect(started).toEqual([1, 2, 3, 4, 5]);
    });

    it.each([0, -1, Number.NaN])(
        "reads a concurrency of %d as one",
        async (concurrency) => {
            const limiter = createLimiter({ concurrency });
            const started: number[] = [];
            void limiter(task(started, 1));
            void limiter(task(started, 2));

            await vi.advanceTimersByTimeAsync(0);

            expect(started).toEqual([1]);
        },
    );

    it("has no limit by default", async () => {
        const limiter = createLimiter();
        const started: number[] = [];
        for (const id of [1, 2, 3]) void limiter(task(started, id));

        await vi.advanceTimersByTimeAsync(0);

        expect(started).toEqual([1, 2, 3]);
    });

    it("keeps going after a failed task", async () => {
        const limiter = createLimiter({ concurrency: 1 });
        const failed = limiter({
            run: () => {
                throw new Error("down");
            },
        });
        const next = limiter({ run: async () => "next" });

        await expect(failed).rejects.toThrow("down");
        await expect(next).resolves.toBe("next");
    });

    it("drops a waiting task on abort and clears the timer", async () => {
        const limiter = createLimiter({ limit: 1 });
        const controller = new AbortController();
        const run = vi.fn(async () => "waited");
        await limiter({ run: async () => "first" });
        const dropped = limiter({ run, signal: controller.signal });
        controller.abort("stop");

        await expect(dropped).rejects.toBe("stop");
        expect(vi.getTimerCount()).toBe(0);
        expect(run).not.toHaveBeenCalled();
    });

    it("rejects a task with an aborted signal", async () => {
        const limiter = createLimiter();
        await expect(
            limiter({
                run: async () => "done",
                signal: AbortSignal.abort("stop"),
            }),
        ).rejects.toBe("stop");
    });
});
