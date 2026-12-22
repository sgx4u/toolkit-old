import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "./create-rate-limiter.js";

describe("createRateLimiter", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("allows limit requests in a window and says when to try again", () => {
        const limiter = createRateLimiter({ limit: 2, interval: 1000 });

        expect(limiter.consume({ key: "a" })).toEqual({
            isAllowed: true,
            remaining: 1,
            retryAfter: 0,
        });
        vi.advanceTimersByTime(300);
        expect(limiter.consume({ key: "a" }).remaining).toBe(0);
        vi.advanceTimersByTime(300);
        expect(limiter.consume({ key: "a" })).toEqual({
            isAllowed: false,
            remaining: 0,
            retryAfter: 400,
        });
        vi.advanceTimersByTime(399);
        expect(limiter.consume({ key: "a" }).isAllowed).toBe(false);
        vi.advanceTimersByTime(1);
        expect(limiter.consume({ key: "a" }).isAllowed).toBe(true);
    });

    it("never allows more than the limit in any window", () => {
        const limiter = createRateLimiter({ limit: 3, interval: 100 });
        const allowedAt: number[] = [];
        for (let time = 0; time < 1000; time += 7) {
            if (limiter.consume({ key: "a" }).isAllowed) allowedAt.push(time);
            vi.advanceTimersByTime(7);
        }

        for (const start of allowedAt) {
            const inWindow = allowedAt.filter(
                (time) => time >= start && time < start + 100,
            );
            expect(inWindow.length).toBeLessThanOrEqual(3);
        }
        expect(allowedAt.length).toBeGreaterThan(25);
    });

    it("counts each key on its own and forgets one on reset", () => {
        const limiter = createRateLimiter({ limit: 1, interval: 1000 });
        limiter.consume({ key: "a" });

        expect(limiter.consume({ key: "b" }).isAllowed).toBe(true);
        expect(limiter.consume({ key: "a" }).isAllowed).toBe(false);
        limiter.reset("a");
        expect(limiter.consume({ key: "a" }).isAllowed).toBe(true);
    });

    it("counts a cost, and waits for enough of it to leave the window", () => {
        const limiter = createRateLimiter({ limit: 10, interval: 1000 });
        limiter.consume({ key: "a", cost: 4 });
        vi.advanceTimersByTime(100);
        limiter.consume({ key: "a", cost: 5 });

        expect(limiter.consume({ key: "a", cost: 5 })).toEqual({
            isAllowed: false,
            remaining: 1,
            retryAfter: 900,
        });
        expect(limiter.consume({ key: "a", cost: 6 }).retryAfter).toBe(1000);
        expect(limiter.consume({ key: "a", cost: 1 }).isAllowed).toBe(true);
    });

    it("never allows a cost above the limit", () => {
        const limiter = createRateLimiter({ limit: 2, interval: 1000 });

        expect(limiter.consume({ key: "a", cost: 3 })).toEqual({
            isAllowed: false,
            remaining: 2,
            retryAfter: Number.POSITIVE_INFINITY,
        });
    });

    it("forgets the key used longest ago when there are too many", () => {
        const limiter = createRateLimiter({
            limit: 1,
            interval: 1000,
            maximumKeys: 2,
        });
        for (const key of ["a", "b", "c"]) limiter.consume({ key });

        expect(limiter.consume({ key: "b" }).isAllowed).toBe(false);
        expect(limiter.consume({ key: "c" }).isAllowed).toBe(false);
        expect(limiter.consume({ key: "a" }).isAllowed).toBe(true);
    });

    it("answers fast for many keys", () => {
        vi.useRealTimers();
        const limiter = createRateLimiter({ limit: 5, interval: 60_000 });
        const started = performance.now();
        for (let id = 0; id < 200_000; id += 1) {
            limiter.consume({ key: `key ${id}` });
        }

        expect(performance.now() - started).toBeLessThan(2000);
    });
});
