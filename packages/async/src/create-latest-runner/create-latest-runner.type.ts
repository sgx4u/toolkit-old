export type CreateLatestRunnerArgumentsType<Input, Value> = {
    /** The work. Stop it when the signal aborts. */
    run: (input: Input, signal: AbortSignal) => Promise<Value>;
};

/** Runs work so that only the newest call counts. */
export type LatestRunnerType<Input, Value> = {
    /** Calls off the call before it and resolves with the result of this one. */
    run: (input: Input) => Promise<Value>;
    /** Calls off the running call, such as when a component goes away. */
    cancel: () => void;
};
