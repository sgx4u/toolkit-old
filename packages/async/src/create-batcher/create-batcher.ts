import { assertCount } from "../utils/count.util.js";
import { toDelay } from "../utils/delay.util.js";
import type {
    BatcherType,
    CreateBatcherArgumentsType,
} from "./create-batcher.type.js";

/** A promise with the functions that settle it. */
type DeferredType<Value> = {
    promise: Promise<Value>;
    resolve: (value: Value) => void;
    reject: (reason: unknown) => void;
};

type BatchType<Key, Value> = {
    calls: Map<Key, DeferredType<Value>>;
    timer: ReturnType<typeof setTimeout>;
};

/**
 * Returns a function that loads one key, and loads the keys of many calls
 * together.
 *
 * Use it when separate parts of an app each ask for one record by id and one
 * query could answer them all. Calls for the same key in one batch share one
 * result. Nothing is kept after a batch, so a later call loads the key again.
 * When `loadMany` fails, every call of that batch rejects with its error.
 *
 * @throws {@link RangeError} When `maximumSize` is not a positive integer or `Infinity`.
 * @throws As a rejection of a call, the error of `loadMany`, the `Error` in the place of its key, or a `RangeError` when `loadMany` resolves with another number of results than it got keys.
 * @example
 * const loadUser = createBatcher({
 *     loadMany: async (ids: number[]) => ids.map((id) => ({ id })),
 * });
 * await Promise.all([loadUser(1), loadUser(2)]) // [{ id: 1 }, { id: 2 }], from one call
 * @see {@link chunkAsyncIterable} Groups the items of a stream.
 */
export function createBatcher<Key, Value>({
    loadMany,
    wait = 0,
    maximumSize = Number.POSITIVE_INFINITY,
}: CreateBatcherArgumentsType<Key, Value>): BatcherType<Key, Value> {
    assertCount({
        functionName: "createBatcher",
        name: "maximumSize",
        value: maximumSize,
    });

    let current: BatchType<Key, Value> | undefined;

    /** Stops collecting and loads the keys of the current batch. */
    function flush(): void {
        const calls = current?.calls;
        clearTimeout(current?.timer);
        current = undefined;
        if (calls !== undefined) void loadBatch({ calls, loadMany });
    }

    return (key) => {
        current ??= {
            calls: new Map(),
            timer: setTimeout(flush, toDelay(wait)),
        };
        const { calls } = current;
        const call = calls.get(key) ?? createDeferred<Value>();
        calls.set(key, call);
        if (calls.size >= maximumSize) flush();

        return call.promise;
    };
}

/** Loads the keys of one batch and settles its calls. It never rejects. */
async function loadBatch<Key, Value>({
    calls,
    loadMany,
}: {
    calls: Map<Key, DeferredType<Value>>;
    loadMany: CreateBatcherArgumentsType<Key, Value>["loadMany"];
}): Promise<void> {
    try {
        const results = await loadMany([...calls.keys()]);
        if (results.length !== calls.size) {
            throw new RangeError(
                `createBatcher: loadMany must resolve with ${calls.size} results, received ${results.length}`,
            );
        }

        let place = 0;
        for (const { resolve, reject } of calls.values()) {
            const result = results[place] as Value | Error;
            if (result instanceof Error) reject(result);
            else resolve(result);
            place += 1;
        }
    } catch (error) {
        for (const { reject } of calls.values()) reject(error);
    }
}

/** Creates a promise that settles from outside. */
function createDeferred<Value>(): DeferredType<Value> {
    let resolve!: DeferredType<Value>["resolve"];
    let reject!: DeferredType<Value>["reject"];
    const promise = new Promise<Value>((onResolve, onReject) => {
        resolve = onResolve;
        reject = onReject;
    });

    return { promise, resolve, reject };
}
