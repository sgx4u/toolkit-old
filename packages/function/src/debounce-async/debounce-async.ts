import { createDebounced } from "../utils/debounce.util.js";
import { assertWait } from "../utils/wait.util.js";
import type {
    DebounceAsyncArgumentsType,
    DebouncedAsyncType,
} from "./debounce-async.type.js";

/** The one promise of the callers who wait for the same run. */
type BatchType<Value> = {
    promise: Promise<Value>;
    resolve: (value: Promise<Value>) => void;
    reject: (reason: unknown) => void;
};

/**
 * Returns an async function that runs after its calls stop for a while, and
 * settles every waiting call with the result of that run.
 *
 * Use it for a check or a search while someone types: a plain
 * {@link debounce} gives the caller nothing to await. The run gets the
 * arguments and the `this` of the newest call. All calls since the last run
 * share one promise, which settles as that run does.
 *
 * The type is that of `run`, so generics and overloads stay. A call of a
 * generic `run` is typed by its own arguments but gets the result for the
 * newest ones. Properties set on `run` are not copied.
 *
 * A run that has started is not stopped, and it can finish after a later one.
 * Where only the newest answer may be used, pass the calls through
 * `createLatestRunner` of `@sgx4u/async-toolkit`. `cancel` rejects the waiting
 * calls with an `AbortError` `DOMException`.
 *
 * A time over 2147483647 milliseconds, about 24.8 days, is cut to that, and so
 * is a `wait` of `Infinity`. A `maximumWait` of `Infinity` is no limit.
 *
 * @throws {@link RangeError} When `wait` is not a number of at least 0, or `maximumWait` is not a number of at least `wait`.
 * @throws As a rejection of a call, the error of `run`, or an `AbortError` `DOMException` when `cancel` ended it.
 * @example
 * const check = debounceAsync({
 *     run: async (name: string) => name.length >= 3,
 *     wait: 300,
 * });
 * await Promise.all([check("an"), check("ana")]) // [true, true]
 * @see {@link debounce} Delays a function whose result nobody awaits.
 */
export function debounceAsync<
    Run extends (...arguments_: never[]) => Promise<unknown>,
>({
    run,
    wait,
    maximumWait = Number.POSITIVE_INFINITY,
}: DebounceAsyncArgumentsType<Run>): DebouncedAsyncType<Run> {
    assertWait({ functionName: "debounceAsync", name: "wait", value: wait });
    assertWait({
        functionName: "debounceAsync",
        name: "maximumWait",
        value: maximumWait,
        minimum: wait,
    });

    const call = run as unknown as (
        this: unknown,
        ...arguments_: unknown[]
    ) => Promise<unknown>;
    let batch: BatchType<unknown> | undefined;
    const timers = createDebounced({
        run: function (this: unknown, ...arguments_: unknown[]): void {
            const current = batch!;
            batch = undefined;
            // The executor turns a throw of `run` into a rejection.
            current.resolve(
                new Promise((resolve) => {
                    resolve(call.apply(this, arguments_));
                }),
            );
        },
        wait,
        isLeading: false,
        isTrailing: true,
        maximumWait,
    });

    /** Asks for a run, and gives the promise the waiting callers share. */
    function debounced(
        this: unknown,
        ...arguments_: unknown[]
    ): Promise<unknown> {
        batch ??= createBatch<unknown>();
        const { promise } = batch;
        timers.apply(this, arguments_);

        return promise;
    }

    return Object.assign(debounced, {
        cancel: (): void => {
            timers.cancel();
            batch?.reject(
                new DOMException("The call was cancelled.", "AbortError"),
            );
            batch = undefined;
        },
        flush: (): Promise<unknown> | undefined => {
            const promise = batch?.promise;
            timers.flush();

            return promise;
        },
        isPending: (): boolean => batch !== undefined,
    }) as unknown as DebouncedAsyncType<Run>;
}

/** Creates a promise that settles from outside. */
function createBatch<Value>(): BatchType<Value> {
    let resolve!: BatchType<Value>["resolve"];
    let reject!: BatchType<Value>["reject"];
    const promise = new Promise<Value>((onResolve, onReject) => {
        resolve = onResolve;
        reject = onReject;
    });

    return { promise, resolve, reject };
}
