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

/** A read or a write of one key that has not finished yet. */
type TaskType = { isWrite: boolean; isOvertaken: boolean };

/**
 * Returns a cache that keeps values as JSON, with an expiry, in `localStorage`
 * or any store with `getItem`, `setItem` and `removeItem`.
 *
 * Every method returns a promise, so a store that answers with promises works
 * the same way. A storage failure never rejects: a read gives `undefined`, a
 * write gives `false` and removes the old value of the key so it is not read
 * again, and `onError` is told. An entry that cannot be read is a miss, and an
 * expired one is removed when it is read. Neither removes a key that a later or
 * still running `set` of the same cache may have written. A value comes back as
 * `JSON.parse` gives it, so a `Date` returns as text; its shape is not checked
 * against `Value`, so change the `prefix` when the shape changes.
 *
 * @throws {@link RangeError} When `timeToLive` is not above 0. `set` rejects with one for a `NaN` `timeToLive`, and with a `TypeError` for a `BigInt` or a circular value, which JSON cannot write.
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
    const running = new Map<string, Set<TaskType>>();

    /**
     * Notes that a read or a write of a key has started. A write overtakes what
     * is already running, and a read starts overtaken while a write runs.
     */
    function start(key: string, isWrite: boolean): TaskType {
        const tasks = running.get(key) ?? new Set<TaskType>();
        const task = { isWrite, isOvertaken: false };
        for (const other of tasks) {
            if (isWrite) other.isOvertaken = true;
            else if (other.isWrite) task.isOvertaken = true;
        }
        running.set(key, tasks.add(task));

        return task;
    }

    /** Forgets a task that has finished. */
    function finish(key: string, task: TaskType): void {
        const tasks = running.get(key);
        tasks?.delete(task);
        if (tasks?.size === 0) running.delete(key);
    }

    /** Returns the store, which may throw when it is blocked or missing. */
    function getStorage(): StorageLikeType {
        return typeof storage === "function" ? storage() : storage;
    }

    /** Removes a key as a write of its own. */
    async function discard(key: string): Promise<void> {
        const task = start(key, true);
        try {
            await remove(key);
        } finally {
            finish(key, task);
        }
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
        const task = start(key, false);
        try {
            return await readEntry(key, task);
        } finally {
            finish(key, task);
        }
    }

    /** Reads a key, and removes what has expired unless a write overtook it. */
    async function readEntry(
        key: string,
        task: TaskType,
    ): Promise<EntryType<Value> | undefined> {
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

        if (!task.isOvertaken) await remove(key);
        return undefined;
    }

    /** Writes a text, and removes the old value when the store refuses it. */
    async function write(key: string, text: string): Promise<boolean> {
        const task = start(key, true);
        try {
            await getStorage().setItem(prefix + key, text);
            return true;
        } catch (error) {
            fail({ operation: "write", key, error });
            // A later write owns the key, so its value must stay.
            if (!task.isOvertaken) await remove(key);
            return false;
        } finally {
            finish(key, task);
        }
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
                await discard(key);
                return false;
            }

            const expiresAt =
                lifetime === Number.POSITIVE_INFINITY ? null : now() + lifetime;
            return write(key, JSON.stringify({ value, expiresAt }));
        },
        delete: discard,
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
