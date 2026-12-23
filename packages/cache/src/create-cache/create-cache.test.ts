import { describe, expect, it } from "vitest";
import { createCache } from "./create-cache.js";
import type {
    CreateCacheArgumentsType,
    EvictionType,
} from "./create-cache.type.js";

function createWatched(
    options: CreateCacheArgumentsType<string, number | undefined> = {},
) {
    let time = 0;
    const evictions: EvictionType<string, number | undefined>[] = [];
    const cache = createCache<string, number | undefined>({
        now: () => time,
        onEvict: (eviction) => evictions.push(eviction),
        ...options,
    });

    return {
        cache,
        evictions,
        wait: (duration: number) => {
            time += duration;
        },
    };
}

describe("createCache", () => {
    it("tells a stored undefined from a miss", () => {
        const { cache } = createWatched();
        cache.set({ key: "a", value: undefined });

        expect(cache.get("a")).toBeUndefined();
        expect(cache.has("a")).toBe(true);
        expect(cache.has("b")).toBe(false);
    });

    it("evicts the entry used longest ago", () => {
        const { cache, evictions } = createWatched({ maximumSize: 2 });
        cache.set({ key: "a", value: 1 });
        cache.set({ key: "b", value: 2 });
        cache.get("a");
        cache.has("b");
        cache.set({ key: "c", value: 3 });

        expect(cache.size).toBe(2);
        expect(evictions).toEqual([{ key: "b", value: 2, reason: "size" }]);
    });

    it("expires a value after its time, however often it is read", () => {
        const { cache, evictions, wait } = createWatched({ timeToLive: 10 });
        cache.set({ key: "a", value: 1 });
        wait(9);
        expect(cache.get("a")).toBe(1);
        wait(1);

        expect(cache.get("a")).toBeUndefined();
        expect(cache.size).toBe(0);
        expect(evictions).toEqual([{ key: "a", value: 1, reason: "expired" }]);
    });

    it("takes a time to live for one entry", () => {
        const { cache, wait } = createWatched({ timeToLive: 10 });
        cache.set({ key: "a", value: 1, timeToLive: 100 });
        cache.set({ key: "b", value: 2 });
        wait(50);

        expect(cache.get("a")).toBe(1);
        expect(cache.has("b")).toBe(false);
    });

    it("does not keep a value that has expired already", () => {
        const { cache, evictions } = createWatched();
        cache.set({ key: "a", value: 1 });
        cache.set({ key: "a", value: 2, timeToLive: -5 });

        expect(cache.has("a")).toBe(false);
        expect(evictions.map(({ reason }) => reason)).toEqual([
            "replaced",
            "expired",
        ]);
    });

    it("reports a replaced value, but not the same value set again", () => {
        const { cache, evictions } = createWatched();
        cache.set({ key: "a", value: 1 });
        cache.set({ key: "a", value: 1 });
        cache.set({ key: "a", value: 2 });

        expect(evictions).toEqual([{ key: "a", value: 1, reason: "replaced" }]);
    });

    it("reports delete and clear", () => {
        const { cache, evictions } = createWatched();
        cache.set({ key: "a", value: 1 });
        cache.set({ key: "b", value: 2 });

        expect(cache.delete("a")).toBe(true);
        expect(cache.delete("a")).toBe(false);
        cache.clear();
        cache.set({ key: "c", value: 3 });

        expect(cache.size).toBe(1);
        expect(evictions.map(({ key, reason }) => [key, reason])).toEqual([
            ["a", "deleted"],
            ["b", "deleted"],
        ]);
    });

    it("removes expired entries on a write and on purgeExpired", () => {
        const { cache, wait } = createWatched({ timeToLive: 10 });
        cache.set({ key: "a", value: 1 });
        wait(10);
        cache.set({ key: "b", value: 2 });
        expect(cache.size).toBe(1);

        cache.set({ key: "c", value: 3, timeToLive: 1 });
        wait(5);
        expect(cache.purgeExpired()).toBe(1);
        expect(cache.size).toBe(1);
    });

    it("keeps the weights within the limit", () => {
        const { cache, evictions } = createWatched({
            maximumWeight: 10,
            getWeight: ({ value }) => value ?? 0,
        });
        cache.set({ key: "a", value: 4 });
        cache.set({ key: "b", value: 6 });
        cache.set({ key: "c", value: 5 });
        expect([cache.has("a"), cache.has("b"), cache.has("c")]).toEqual([
            false,
            false,
            true,
        ]);

        cache.set({ key: "c", value: 11 });
        expect(cache.has("c")).toBe(false);
        expect(evictions.at(-1)).toEqual({
            key: "c",
            value: 11,
            reason: "size",
        });
    });

    it("throws for limits and weights that cannot be right", () => {
        expect(() => createCache({ maximumSize: 0 })).toThrow(
            "createCache: maximumSize must be a positive integer or Infinity, received 0",
        );
        expect(() => createCache({ timeToLive: Number.NaN })).toThrow(
            RangeError,
        );
        expect(() =>
            createCache({ maximumWeight: 0, getWeight: () => 1 }),
        ).toThrow(RangeError);
        expect(() => createCache({ maximumWeight: 5 })).toThrow(
            "createCache: getWeight must be given with maximumWeight",
        );
        for (const weight of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
            const cache = createCache({
                maximumWeight: 5,
                getWeight: () => weight,
            });
            expect(() => cache.set({ key: "a", value: 1 })).toThrow(
                "createCache: weight must be a finite number of 0 or more",
            );
        }
        expect(() =>
            createCache().set({ key: "a", value: 1, timeToLive: Number.NaN }),
        ).toThrow(RangeError);
    });

    it("works without any argument", () => {
        const cache = createCache();
        cache.set({ key: "a", value: 1 });

        expect(cache.get("a")).toBe(1);
    });

    it("reports every value that left when onEvict throws", () => {
        const seen: string[] = [];
        let time = 0;
        const cache = createCache<string, number>({
            maximumWeight: 3,
            getWeight: ({ value }) => value,
            now: () => time,
            onEvict: ({ key }) => {
                seen.push(key);
                throw new Error(`no ${key}`);
            },
        });
        const fill = () => {
            for (const key of ["a", "b"]) cache.set({ key, value: 1 });
        };

        fill();
        expect(() => cache.set({ key: "c", value: 3 })).toThrow("no a");
        expect(seen.splice(0)).toEqual(["a", "b"]);
        expect(cache.size).toBe(1);

        expect(() => cache.delete("c")).toThrow("no c");
        fill();
        seen.length = 0;
        expect(() => cache.clear()).toThrow("no a");
        expect(seen.splice(0)).toEqual(["a", "b"]);

        fill();
        time = Number.POSITIVE_INFINITY;
        expect(() => cache.purgeExpired()).toThrow("no a");
        expect(seen).toEqual(["a", "b"]);
        expect(cache.size).toBe(0);
    });

    it("reports an expired entry as expired on clear and on set", () => {
        const { cache, evictions, wait } = createWatched({ timeToLive: 10 });
        cache.set({ key: "a", value: 1 });
        wait(10);
        cache.clear();
        cache.set({ key: "b", value: 2 });
        wait(10);
        cache.set({ key: "b", value: 3 });

        expect(evictions).toEqual([
            { key: "a", value: 1, reason: "expired" },
            { key: "b", value: 2, reason: "expired" },
        ]);
    });

    it("starts the total weight at 0 again once empty", () => {
        const cache = createCache<string, number>({
            maximumWeight: 0.3,
            getWeight: ({ value }) => value,
        });
        // Taking these weights away again leaves a tiny remainder.
        cache.set({ key: "a", value: 0.1 });
        cache.set({ key: "b", value: 0.2 });
        cache.delete("b");
        cache.set({ key: "c", value: 0.3 });
        cache.set({ key: "d", value: 0 });

        expect(cache.has("c")).toBe(true);
        expect(cache.size).toBe(2);
    });

    it("ignores a rejection of an async onEvict", async () => {
        const seen: string[] = [];
        const cache = createCache<string, number>({
            onEvict: async ({ key }) => {
                seen.push(key);
                throw new Error("close failed");
            },
        });
        cache.set({ key: "a", value: 1 });

        expect(cache.delete("a")).toBe(true);
        expect(seen).toEqual(["a"]);
        // Vitest fails the run on a rejection that nothing handles.
        await new Promise((resolve) => setTimeout(resolve, 0));
    });
});
