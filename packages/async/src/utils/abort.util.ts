/**
 * Runs `run` and rejects with `signal.reason` as soon as `signal` aborts.
 * The listener is removed when the call settles.
 */
export async function runUntilAbort<Value>(
    run: () => Promise<Value>,
    signal: AbortSignal | undefined,
): Promise<Value> {
    if (signal === undefined) return run();
    signal.throwIfAborted();

    let onAbort = (): void => undefined;
    const aborted = new Promise<never>((_resolve, reject) => {
        onAbort = () => reject(signal.reason);
        signal.addEventListener("abort", onAbort, { once: true });
    });
    // A synchronous throw becomes a rejection, so `aborted` is always handled.
    const work = new Promise<Value>((resolve) => resolve(run()));
    try {
        return await Promise.race([work, aborted]);
    } finally {
        signal.removeEventListener("abort", onAbort);
    }
}
