import { describe, expect, it, vi } from "vitest";
import { createStorageCache } from "./create-storage-cache.js";
import type { StorageLikeType } from "./create-storage-cache.type.js";

function createMapStorage() {
    const items = new Map<string, string>();
    const storage: StorageLikeType = {
        getItem: (key) => items.get(key) ?? null,
        setItem: (key, value) => items.set(key, value),
        removeItem: (key) => items.delete(key),
    };

    return { items, storage };
}

describe("createStorageCache", () => {
    it("stores JSON under the prefix and reads it back", async () => {
        const { items, storage } = createMapStorage();
        const cache = createStorageCache<{ name: string }>({
            storage,
            prefix: "app:",
        });

        expect(await cache.set({ key: "a", value: { name: "Asha" } })).toBe(
            true,
        );
        expect(items.get("app:a")).toBe(
            '{"value":{"name":"Asha"},"expiresAt":null}',
        );
        expect(await cache.get("a")).toEqual({ name: "Asha" });
        await cache.delete("a");
        expect(await cache.get("a")).toBeUndefined();
    });

    it("tells a stored undefined from a miss", async () => {
        const { storage } = createMapStorage();
        const cache = createStorageCache<string | undefined>({ storage });
        await cache.set({ key: "a", value: undefined });

        expect(await cache.has("a")).toBe(true);
        expect(await cache.has("b")).toBe(false);
    });

    it("removes an expired value when it is read", async () => {
        const { items, storage } = createMapStorage();
        let time = 1000;
        const cache = createStorageCache({
            storage,
            timeToLive: 10,
            now: () => time,
        });
        await cache.set({ key: "a", value: 1 });
        await cache.set({ key: "b", value: 2, timeToLive: 100 });
        time += 10;

        expect(await cache.get("a")).toBeUndefined();
        expect(await cache.get("b")).toBe(2);
        expect([...items.keys()]).toEqual(["b"]);
        expect(await cache.set({ key: "b", value: 3, timeToLive: 0 })).toBe(
            false,
        );
        expect(items.size).toBe(0);
    });

    it("treats a damaged entry as missing and leaves it", async () => {
        const { items, storage } = createMapStorage();
        const cache = createStorageCache({ storage });
        for (const text of ["{", "1", "null", '"x"', '{"value":1}', "[1]"]) {
            items.set("a", text);
            expect(await cache.get("a")).toBeUndefined();
            expect(items.get("a")).toBe(text);
        }
    });

    it("works with a storage that answers with promises", async () => {
        const { storage } = createMapStorage();
        const cache = createStorageCache({
            storage: {
                getItem: async (key) => storage.getItem(key),
                setItem: async (key, value) => storage.setItem(key, value),
                removeItem: async (key) => storage.removeItem(key),
            },
        });
        await cache.set({ key: "a", value: 1 });

        expect(await cache.get("a")).toBe(1);
    });

    it("drops the old value when the storage is full", async () => {
        const { items, storage } = createMapStorage();
        const full = new Error("QuotaExceededError");
        const onError = vi.fn();
        const cache = createStorageCache({ storage, onError });
        await cache.set({ key: "a", value: 1 });
        storage.setItem = () => {
            throw full;
        };

        expect(await cache.set({ key: "a", value: 2 })).toBe(false);
        expect(items.has("a")).toBe(false);
        expect(onError.mock.calls).toEqual([
            [{ operation: "write", key: "a", error: full }],
        ]);
    });

    it("never breaks the caller when the storage is blocked", async () => {
        const onError = vi.fn(() => {
            throw new Error("logger");
        });
        const cache = createStorageCache({
            storage: () => {
                throw new Error("SecurityError");
            },
            onError,
        });

        expect(await cache.get("a")).toBeUndefined();
        expect(await cache.set({ key: "a", value: 1 })).toBe(false);
        await expect(cache.delete("a")).resolves.toBeUndefined();
        expect(onError).toHaveBeenCalledTimes(4);
    });

    it("throws for a time or a value it cannot use", async () => {
        const { storage } = createMapStorage();
        expect(() => createStorageCache({ storage, timeToLive: 0 })).toThrow(
            "createStorageCache: timeToLive must be above 0, received 0",
        );
        const cache = createStorageCache({ storage });
        await expect(
            cache.set({ key: "a", value: 1, timeToLive: Number.NaN }),
        ).rejects.toThrow(RangeError);
        await expect(cache.set({ key: "a", value: 1n })).rejects.toThrow(
            TypeError,
        );
    });

    it("keeps a value written while an expired one is read", async () => {
        const { storage } = createMapStorage();
        let time = 0;
        const cache = createStorageCache({
            storage,
            timeToLive: 10,
            now: () => time,
        });
        await cache.set({ key: "a", value: "old" });
        time = 10;

        const [read, saved] = await Promise.all([
            cache.get("a"),
            cache.set({ key: "a", value: "new" }),
        ]);

        expect([read, saved]).toEqual([undefined, true]);
        expect(await cache.get("a")).toBe("new");
    });

    it("keeps a value whose write is still running when the old one is read", async () => {
        const { items, storage } = createMapStorage();
        let time = 0;
        let land = () => {};
        const cache = createStorageCache({
            storage: {
                ...storage,
                setItem: (key, value) =>
                    new Promise<void>((resolve) => {
                        land = () => {
                            items.set(key, value);
                            resolve();
                        };
                    }),
            },
            timeToLive: 10,
            now: () => time,
        });
        items.set("a", '{"value":"old","expiresAt":10}');
        time = 10;

        const saving = cache.set({ key: "a", value: "new" });
        const reading = cache.get("a");
        land();

        expect(await reading).toBeUndefined();
        expect(await saving).toBe(true);
        expect(await cache.get("a")).toBe("new");
    });

    it("keeps a later write when an earlier one fails after it", async () => {
        const { storage } = createMapStorage();
        let fail = () => {};
        let isFirst = true;
        const cache = createStorageCache({
            storage: {
                ...storage,
                setItem: async (key, value) => {
                    if (!isFirst) {
                        storage.setItem(key, value);
                        return;
                    }
                    isFirst = false;
                    await new Promise<void>((_resolve, reject) => {
                        fail = () => reject(new Error("QuotaExceededError"));
                    });
                },
            },
        });

        const first = cache.set({ key: "a", value: 1 });
        expect(await cache.set({ key: "a", value: 2 })).toBe(true);
        fail();

        expect(await first).toBe(false);
        expect(await cache.get("a")).toBe(2);
    });

    it("removes the old value when every write running together fails", async () => {
        const { items, storage } = createMapStorage();
        const cache = createStorageCache({
            storage: {
                ...storage,
                setItem: () => Promise.reject(new Error("QuotaExceededError")),
            },
        });
        items.set("a", '{"value":0,"expiresAt":null}');

        await Promise.all([
            cache.set({ key: "a", value: 1 }),
            cache.set({ key: "a", value: 2 }),
        ]);

        expect(items.has("a")).toBe(false);
    });
});
