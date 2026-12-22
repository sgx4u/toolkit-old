# Function reference

Every function `@sgx4u/async-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                         | What it does                                                                                                            |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [`chunkAsyncIterable`](./src/chunk-async-iterable/chunk-async-iterable.ts)       | Groups the items of a stream into arrays of `size`.                                                                     |
| [`createBatcher`](./src/create-batcher/create-batcher.ts)                        | Returns a function that loads one key, and loads the keys of many calls together.                                       |
| [`createKeyedMutex`](./src/create-keyed-mutex/create-keyed-mutex.ts)             | Returns a lock for each key, so that work for one key runs one at a time and work for different keys runs side by side. |
| [`createLatestRunner`](./src/create-latest-runner/create-latest-runner.ts)       | Returns a runner whose newest call calls off the one before it.                                                         |
| [`createLimiter`](./src/create-limiter/create-limiter.ts)                        | Returns a queue that limits how many tasks run at once and how often one starts.                                        |
| [`createMutex`](./src/create-mutex/create-mutex.ts)                              | Returns a lock that one holder can have at a time.                                                                      |
| [`createQueue`](./src/create-queue/create-queue.ts)                              | Returns a queue of tasks with priorities that can be paused, cleared and waited for.                                    |
| [`createRateLimiter`](./src/create-rate-limiter/create-rate-limiter.ts)          | Returns a limiter that answers at once whether a key may do something now.                                              |
| [`createSemaphore`](./src/create-semaphore/create-semaphore.ts)                  | Returns a lock that a fixed number of holders can have at the same time.                                                |
| [`getBackoffDelay`](./src/get-backoff-delay/get-backoff-delay.ts)                | Returns how long to wait before trying again, with exponential backoff.                                                 |
| [`isAbortError`](./src/is-abort-error/is-abort-error.ts)                         | Reports whether an error means that work was called off, not that it failed.                                            |
| [`isTimeoutError`](./src/is-timeout-error/is-timeout-error.ts)                   | Reports whether an error means that work took too long.                                                                 |
| [`iteratePages`](./src/iterate-pages/iterate-pages.ts)                           | Loads the pages of a list one after another, until there is no next cursor.                                             |
| [`mapAsyncIterable`](./src/map-async-iterable/map-async-iterable.ts)             | Changes each item of a stream, several at a time if you want.                                                           |
| [`mergeAsyncIterables`](./src/merge-async-iterables/merge-async-iterables.ts)    | Reads several streams at once and gives their items as they arrive.                                                     |
| [`onAbort`](./src/on-abort/on-abort.ts)                                          | Calls a listener when a signal aborts, also when it already has.                                                        |
| [`poll`](./src/poll/poll.ts)                                                     | Calls `run` until its result is the one you wait for, and resolves with it.                                             |
| [`raceWithSignal`](./src/race-with-signal/race-with-signal.ts)                   | Waits for a promise, but gives up as soon as a signal aborts.                                                           |
| [`resolveObject`](./src/resolve-object/resolve-object.ts)                        | Awaits every value of an object and resolves with an object of the results.                                             |
| [`retry`](./src/retry/retry.ts)                                                  | Calls `run` until it resolves, waiting longer after each failure.                                                       |
| [`sleep`](./src/sleep/sleep.ts)                                                  | Waits a number of milliseconds.                                                                                         |
| [`timeoutAsyncIterable`](./src/timeout-async-iterable/timeout-async-iterable.ts) | Passes on the items of a stream, and fails when the next one takes too long.                                            |
| [`toAsyncIterable`](./src/to-async-iterable/to-async-iterable.ts)                | Reads an array, a stream or another source of items as an async iterable.                                               |
| [`withTimeout`](./src/with-timeout/with-timeout.ts)                              | Runs `run` and rejects when it takes longer than `timeout` milliseconds.                                                |
| [`yieldToEventLoop`](./src/yield-to-event-loop/yield-to-event-loop.ts)           | Gives waiting input and other work a turn before the next line runs.                                                    |
