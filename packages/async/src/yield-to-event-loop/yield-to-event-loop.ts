type SchedulerType = { yield?: () => Promise<void> };

/**
 * Lets waiting input, timers and network events run before the next line.
 *
 * Call it now and then inside long work, such as every few milliseconds of a
 * loop over 100,000 rows, so that a page stays responsive and a server answers
 * other requests. An `await` of a resolved promise does not do that, because
 * it continues before any of them. Where the platform has `scheduler.yield`,
 * the work continues before other tasks of the same priority.
 *
 * @example
 * for (const [index, row] of rows.entries()) {
 *     if (index % 1000 === 0) await yieldToEventLoop();
 *     handleRow(row);
 * }
 * @see {@link sleep} Waits a number of milliseconds.
 */
export async function yieldToEventLoop(): Promise<void> {
    const { scheduler } = globalThis as { scheduler?: SchedulerType };
    if (scheduler?.yield !== undefined) return scheduler.yield();

    await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
    });
}
