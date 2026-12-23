export type DebounceAsyncArgumentsType<
    This,
    Arguments extends unknown[],
    Value,
> = {
    /** The async function to delay. It gets the arguments of the newest call. */
    run: (this: This, ...arguments_: Arguments) => Promise<Value>;
    /**
     * How many milliseconds without a call must pass before `run` runs. 0 or
     * more.
     */
    wait: number;
    /**
     * The most milliseconds calls that do not stop can hold back a run. At
     * least `wait`.
     *
     * @defaultValue no limit
     */
    maximumWait?: number;
};

/** A debounced async function. */
export type DebouncedAsyncType<This, Arguments extends unknown[], Value> = {
    /** Asks for a run, and settles as the run that serves this call does. */
    (this: This, ...arguments_: Arguments): Promise<Value>;
    /** Drops the run that waits and rejects its callers with an `AbortError`. */
    cancel: () => void;
    /**
     * Runs the waiting call at once, and gives the promise of its callers, or
     * `undefined` when nothing waits.
     */
    flush: () => Promise<Value> | undefined;
    /** Says whether a run is waiting. A run that has started is not. */
    isPending: () => boolean;
};
