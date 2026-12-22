# Function reference

Every function `@sgx4u/async-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                          | What it does                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [`createLimiter`](./src/create-limiter/create-limiter.ts)         | Returns a queue that limits how many tasks run at once and how often one starts. |
| [`getBackoffDelay`](./src/get-backoff-delay/get-backoff-delay.ts) | Returns how long to wait before trying again, with exponential backoff.          |
| [`retry`](./src/retry/retry.ts)                                   | Calls `run` until it resolves, waiting longer after each failure.                |
| [`withTimeout`](./src/with-timeout/with-timeout.ts)               | Runs `run` and rejects when it takes longer than `timeout` milliseconds.         |
