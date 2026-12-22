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

    it.each([
        [
            { limit: 0, interval: 5 },
            "limit must be a positive integer or Infinity, received 0",
        ],
        [
            { limit: 1, interval: 0 },
            "interval must be a number above 0, received 0",
        ],
        [
            { limit: 1, interval: Number.NaN },
            "interval must be a number above 0, received NaN",
        ],
        [
            { limit: 1, interval: 5, maximumKeys: 0 },
            "maximumKeys must be a positive integer or Infinity, received 0",
        ],
    ])("throws for %o", (options, message) => {
        expect(() => createRateLimiter(options)).toThrow(
            new RangeError(`createRateLimiter: ${message}`),
        );
    });

    it("counts in a window longer than a timer takes", () => {
        const day = 86_400_000;
        const limiter = createRateLimiter({ limit: 1, interval: 30 * day });
        limiter.consume({ key: "a" });

        const { isAllowed, retryAfter } = limiter.consume({ key: "a" });

        expect(isAllowed).toBe(false);
        expect(retryAfter).toBeGreaterThan(29 * day);
    });

    it("says when a request within the limit fits, for every fraction", () => {
        for (let percent = 1; percent < 100; percent += 1) {
            const limiter = createRateLimiter({ limit: 1, interval: 60_000 });
            limiter.consume({ key: "a", cost: percent / 100 });

            const { retryAfter } = limiter.consume({ key: "a", cost: 1 });

            expect(retryAfter).toBeGreaterThan(50_000);
            expect(retryAfter).toBeLessThanOrEqual(60_000);
        }
    });

    it.each([2, 4, 5, 8, 10, 20])(
        "lets %i equal parts of the limit through",
        (parts) => {
            const limiter = createRateLimiter({ limit: 1, interval: 60_000 });
            const answers = Array.from({ length: parts + 1 }, () =>
                limiter.consume({ key: "a", cost: 1 / parts }),
            );

            expect(answers.map(({ isAllowed }) => isAllowed)).toEqual([
                ...Array.from({ length: parts }, () => true),
                false,
            ]);
        },
    );

    it("never reports less than nothing left", () => {
        const limiter = createRateLimiter({ limit: 1, interval: 1000 });
        for (let index = 0; index < 20; index += 1) {
            limiter.consume({ key: "a", cost: 0.05 });
        }

        expect(limiter.consume({ key: "a" }).remaining).toBe(0);
    });
});
