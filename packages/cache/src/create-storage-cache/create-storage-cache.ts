import { assertNumber, assertPositive } from "../utils/assert.util.js";
import { report } from "../utils/report.util.js";
import type {
    CreateStorageCacheArgumentsType,
    StorageCacheErrorType,
    StorageCacheType,
    StorageLikeType,
} from "./create-storage-cache.type.js";

/** What is written under a key. `null` means it never expires. */
type EntryType<Value> = { value: Value; expiresAt: number | null };

/**
 * Returns a cache that keeps values as JSON, with an expiry, in `localStorage`
 * or any store with `getItem`, `setItem` and `removeItem`.
 *
 * Every method returns a promise, so a store that answers with promises works
 * the same way. A storage failure never rejects: a read gives `undefined`, a
 * write gives `false` and removes the old value of the key so it is not read
 * again, and `onError` is told. An entry that cannot be read is a miss, and an
 * expired one is removed when it is read. A value comes back as `JSON.parse`
 * gives it, so a `Date` returns as text; its shape is not checked against
 * `Value`, so change the `prefix` when the shape changes.
 *
 * @throws {@link RangeError} When `timeToLive` is not above 0. `set` rejects with one for a `NaN` `timeToLive`, and with a `TypeError` for a value JSON cannot write, such as a `BigInt`.
 * @example
 * const items = new Map<string, string>();
 * const drafts = createStorageCache<{ title: string }>({
 *     storage: {
 *         getItem: (key) => items.get(key) ?? null,
 *         setItem: (key, value) => items.set(key, value),
 *         removeItem: (key) => items.delete(key),
 *     },
 *     prefix: "draft:",
 * });
 * await drafts.set({ key: "7", value: { title: "Hi" } }) // true
 * await drafts.get("7") // { title: "Hi" }
 * @see {@link createCache} Keeps values in memory.
 */
export function createStorageCache<Value = unknown>({
    storage,
    prefix = "",
    timeToLive = Number.POSITIVE_INFINITY,
    onError,
    now = Date.now,
}: CreateStorageCacheArgumentsType): StorageCacheType<Value> {
    const functionName = "createStorageCache";
    assertPositive({ functionName, name: "timeToLive", value: timeToLive });

    /** Returns the store, which may throw when it is blocked or missing. */
    function getStorage(): StorageLikeType {
        return typeof storage === "function" ? storage() : storage;
    }

    /** Removes a key, and reports a store that cannot. */
    async function remove(key: string): Promise<void> {
        try {
            await getStorage().removeItem(prefix + key);
        } catch (error) {
            fail({ operation: "remove", key, error });
        }
    }

    /** Tells the caller that the store failed. */
    function fail(event: StorageCacheErrorType): void {
        report(onError, event);
    }

    /** Returns the entry of a key that can be read and still lasts. */
    async function read(key: string): Promise<EntryType<Value> | undefined> {
        let text: string | null;
        try {
            text = await getStorage().getItem(prefix + key);
        } catch (error) {
            fail({ operation: "read", key, error });
            return undefined;
        }

        const entry = parseEntry<Value>(text);
        if (!entry) return undefined;
        if (entry.expiresAt === null || now() < entry.expiresAt) return entry;

        await remove(key);
        return undefined;
    }

    return {
        get: async (key) => (await read(key))?.value,
        has: async (key) => (await read(key)) !== undefined,
        async set({ key, value, timeToLive: lifetime = timeToLive }) {
            assertNumber({
                functionName,
                name: "timeToLive",
                value: lifetime,
            });
            if (lifetime <= 0) {
                await remove(key);
                return false;
            }

            const expiresAt =
                lifetime === Number.POSITIVE_INFINITY ? null : now() + lifetime;
            const text = JSON.stringify({ value, expiresAt });
            try {
                await getStorage().setItem(prefix + key, text);
                return true;
            } catch (error) {
                fail({ operation: "write", key, error });
                await remove(key);
                return false;
            }
        },
        delete: remove,
    };
}

/** Reads a stored text, or `undefined` when it is not an entry of the cache. */
function parseEntry<Value>(text: unknown): EntryType<Value> | undefined {
    if (typeof text !== "string") return undefined;

    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        return undefined;
    }
    if (typeof parsed !== "object" || parsed === null) return undefined;

    const { value, expiresAt } = parsed as Partial<EntryType<Value>>;
    if (expiresAt !== null && typeof expiresAt !== "number") return undefined;

    // A stored `undefined` has no `value` field in the JSON.
    return { value: value as Value, expiresAt };
}
