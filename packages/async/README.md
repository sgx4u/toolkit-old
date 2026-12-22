<div align="center">
<h1 align="center">⚙️ @sgx4u/async-toolkit ⚙️</h1>

<h3 align="center">Retries, waits, time limits, locks, queues and rate limits for async work, and helpers for async iterables.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/async-toolkit` is 25 functions for async work: retry it and wait for it, put a time limit on it, cancel it, limit how much runs at once and how often, lock a shared resource, batch loads, and read, map, group and merge async iterables. Every function is a named export of one entry point, so a bundler keeps only the ones you import. There are no dependencies.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover, and the arguments are described on the fields of the type in the function's `.type.ts` file.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/async-toolkit       # pnpm
npm install @sgx4u/async-toolkit    # npm
yarn add @sgx4u/async-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`).

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createLimiter,
    createMutex,
    mapAsyncIterable,
    poll,
    retry,
    withTimeout,
} from "@sgx4u/async-toolkit";

await retry({
    run: async ({ attempt }) => {
        if (attempt < 3) throw new Error("busy");
        return "done";
    },
    baseDelay: 10,
});
// "done"

await withTimeout({ run: async () => "done", timeout: 1000 });
// "done"

await poll({
    run: async () => ({ status: "ready" }),
    shouldStop: (job) => job.status === "ready",
    timeout: 60_000,
});
// { status: "ready" }

const limiter = createLimiter({ concurrency: 2 });
await Promise.all([1, 2, 3].map((id) => limiter({ run: async () => id })));
// [1, 2, 3]

const mutex = createMutex();
await mutex.runExclusive({ run: async () => "one at a time" });
// "one at a time"

const pages = mapAsyncIterable({
    source: ["/a", "/b", "/c"],
    mapper: async (path) => path.length,
    concurrency: 2,
});
for await (const length of pages) console.log(length);
// 2, 2, 2
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **A promise rejects when the work fails.** A call rejects with the error of the work, unchanged, or with the reason of the abort. A call that runs out of time rejects with a `TimeoutError`, and one that a newer call, `cancel` or `clear` ended rejects with an `AbortError`; `isTimeoutError` and `isAbortError` tell them apart. A loop over an async iterable throws the same errors.
- **Stop with a signal.** Pass an `AbortSignal` to stop a wait, and use the signal `run` receives to stop the work itself.
- **A count that makes no sense is an error.** A `concurrency`, `limit`, `size` or other count that is not a positive integer or `Infinity`, and an `interval` of a limit that is not above 0, give a `RangeError`: the limit would silently be another one, or none. A negative or `NaN` wait is `0`.
- **The types are the contract.** A function takes what its types say and does not check a typed argument at run time.
- **Argument shape.** A function that takes one value takes it directly, such as `resolveObject(values)`. One that takes several takes one flat object.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/FUNCTIONS.md) lists all 25 in one table; `pnpm functions` writes it and these lines.

<h3 id="retries">Retries and polling</h3>

Try work again, or wait for a result.

- [`retry`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/retry/retry.ts) — Calls `run` until it resolves, waiting longer after each failure.
- [`getBackoffDelay`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/get-backoff-delay/get-backoff-delay.ts) — Returns how long to wait before trying again, with exponential backoff.
- [`poll`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/poll/poll.ts) — Calls `run` until its result is the one you wait for, and resolves with it.

<h3 id="waiting">Waiting</h3>

Wait, give way to other work, and wait for several values.

- [`sleep`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/sleep/sleep.ts) — Waits a number of milliseconds.
- [`yieldToEventLoop`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/yield-to-event-loop/yield-to-event-loop.ts) — Lets waiting input, timers and network events run before the next line.
- [`resolveObject`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/resolve-object/resolve-object.ts) — Awaits every value of an object and resolves with an object of the results.

<h3 id="cancellation">Time limits and cancellation</h3>

End a wait, and tell why it ended.

- [`withTimeout`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/with-timeout/with-timeout.ts) — Runs `run` and rejects when it takes longer than `timeout` milliseconds.
- [`raceWithSignal`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/race-with-signal/race-with-signal.ts) — Waits for a promise, but gives up as soon as a signal aborts.
- [`onAbort`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/on-abort/on-abort.ts) — Calls a listener when a signal aborts, also when it already has.
- [`isAbortError`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/is-abort-error/is-abort-error.ts) — Reports whether an error means that work was called off, not that it failed.
- [`isTimeoutError`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/is-timeout-error/is-timeout-error.ts) — Reports whether an error means that work took too long.

<h3 id="concurrency">Limits, locks and queues</h3>

Bound how much runs at once and how often.

- [`createLimiter`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-limiter/create-limiter.ts) — Returns a queue that limits how many tasks run at once and how often one starts.
- [`createRateLimiter`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-rate-limiter/create-rate-limiter.ts) — Returns a limiter that answers at once whether a key may do something now.
- [`createQueue`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-queue/create-queue.ts) — Returns a queue of tasks with priorities that can be paused, cleared and waited for.
- [`createSemaphore`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-semaphore/create-semaphore.ts) — Returns a lock that a fixed number of holders can have at the same time.
- [`createMutex`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-mutex/create-mutex.ts) — Returns a lock that one holder can have at a time.
- [`createKeyedMutex`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-keyed-mutex/create-keyed-mutex.ts) — Returns a lock for each key, so that work for one key runs one at a time and work for different keys runs side by side.
- [`createLatestRunner`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-latest-runner/create-latest-runner.ts) — Returns a runner whose newest call calls off the one before it.
- [`createBatcher`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/create-batcher/create-batcher.ts) — Returns a function that loads one key, and loads the keys of many calls together.

<h3 id="iterables">Async iterables</h3>

Read streams, pages and other sources item by item.

- [`toAsyncIterable`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/to-async-iterable/to-async-iterable.ts) — Reads an array, a stream or another source of items as an async iterable.
- [`mapAsyncIterable`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/map-async-iterable/map-async-iterable.ts) — Changes each item of a stream, several at a time if you want.
- [`chunkAsyncIterable`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/chunk-async-iterable/chunk-async-iterable.ts) — Groups the items of a stream into arrays of `size`.
- [`mergeAsyncIterables`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/merge-async-iterables/merge-async-iterables.ts) — Reads several streams at once and gives their items as they arrive.
- [`timeoutAsyncIterable`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/timeout-async-iterable/timeout-async-iterable.ts) — Passes on the items of a stream, and fails when the next one takes too long.
- [`iteratePages`](https://github.com/sgx4u/toolkit/blob/release/async-toolkit/v1/packages/async/src/iterate-pages/iterate-pages.ts) — Loads the pages of a list one after another, until there is no next cursor.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh
