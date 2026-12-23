/**
 * A function whose runs are delayed or limited, with the methods that control
 * the run that waits.
 */
export type RateLimitedType<This, Arguments extends unknown[], Result> = {
    /** Asks for a run, and gives the result of the last run so far. */
    (this: This, ...arguments_: Arguments): Result | undefined;
    /** Drops the run that waits and starts over. */
    cancel: () => void;
    /**
     * Runs the waiting call at once. It gives the result of the last run,
     * also when nothing waited.
     */
    flush: () => Result | undefined;
    /** Says whether a run is waiting. */
    isPending: () => boolean;
};
