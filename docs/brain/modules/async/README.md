---
id: async
type: module
code: [packages/async/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Async ⚙️</h1>

<h3 align="center">Retries async work with backoff, limits how much runs at once and how often, and sets a time limit.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **4 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/async`](../../../project/async/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers run async work that may fail, hang or come too fast.

1. `retry` calls a function until it resolves, with exponential backoff between attempts. A caller decides what is retried and may give its own delay, such as from `Retry-After`.
2. `getBackoffDelay` returns that delay, with no jitter, full jitter or equal jitter.
3. `withTimeout` aborts and rejects work that takes too long.
4. `createLimiter` returns a queue that limits how many tasks run at once and how many start in an interval.
5. A promise rejects with the error of the work, unchanged, or with the abort reason; `withTimeout` adds a `TimeoutError`. Nothing else throws, and nothing mutates its input.
6. One entry point, `@sgx4u/async-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** HTTP, so reading a status or a header is the [`http`](../http/README.md) package's; presets for one provider; circuit breakers and caches.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

27 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

`createLimiter` stays beside `createQueue`: the limiter has a rolling interval; the queue has priorities, pause and `onIdle`. `Promise.withResolvers`, `AbortSignal.any` and `AbortSignal.timeout` are built in, so they have no export here.

Rules for this work, beside the [Rules](#rules) of the package:

- Every function that waits takes a `signal` and removes its listeners and timers when it settles.
- Abort and timeout errors have the platform's names, `AbortError` and `TimeoutError`.

<h3 id="waiting">🔹 Waiting</h3>

Built by [T-001](./T-001-waiting-and-cancellation.md).

| Export             | What it does                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| `sleep`            | Resolves after `duration` milliseconds, or rejects when `signal` aborts.                                 |
| `waitUntil`        | Polls a condition until it is true, with `interval`, `timeout` and `signal`.                             |
| `poll`             | Runs a task again and again until `shouldStop` says so, with `interval`, `maximumAttempts` and `signal`. |
| `yieldToEventLoop` | Lets pending input and timers run before long work continues.                                            |

<h3 id="promises">🔹 Promises</h3>

Built by [T-001](./T-001-waiting-and-cancellation.md).

| Export           | What it does                                                                                  |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `isPromiseLike`  | Type guard for a value with a `then` method.                                                  |
| `resolveObject`  | Awaits every value of an object and returns an object of results.                             |
| `settle`         | Awaits one promise and returns `{ status, value }` or `{ status, reason }` and never rejects. |
| `raceWithSignal` | Returns the promise's result, or rejects as soon as the signal aborts.                        |

<h3 id="cancellation">🔹 Cancellation</h3>

Built by [T-001](./T-001-waiting-and-cancellation.md).

| Export               | What it does                                                           |
| -------------------- | ---------------------------------------------------------------------- |
| `createAbortError`   | Creates the `AbortError` a platform would throw.                       |
| `createTimeoutError` | Creates the `TimeoutError` a platform would throw.                     |
| `isAbortError`       | True for an abort error from any realm.                                |
| `isTimeoutError`     | True for a timeout error from any realm.                               |
| `onAbort`            | Calls a listener once on abort and returns a function that removes it. |

<h3 id="concurrency">🔹 Concurrency</h3>

Built by [T-002](./T-002-locks-and-queues.md).

| Export                | What it does                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------- |
| `createMutex`         | A lock: `runExclusive`, `acquire` (returns `release`) and `isLocked`.                         |
| `createSemaphore`     | A lock with `permits` slots, with the same methods as the mutex.                              |
| `createQueue`         | A task queue with `concurrency`, priorities, `pause`, `resume`, `clear`, `size` and `onIdle`. |
| `createBatcher`       | Collects calls in a window and loads all keys at once, like a data loader.                    |
| `createReadWriteLock` | Many readers or one writer at a time.                                                         |
| `runSerially`         | Wraps an async function so its calls never overlap.                                           |

<h3 id="async-iterables">🔹 Async iterables</h3>

Built by [T-003](./T-003-async-iterables.md).

| Export                 | What it does                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `toAsyncIterable`      | Makes an async iterable from an iterable, a promise of one, or a `ReadableStream`. |
| `collectAsyncIterable` | Reads every item into an array, with an optional `limit`.                          |
| `mapAsyncIterable`     | Maps each item lazily, with optional `concurrency`.                                |
| `filterAsyncIterable`  | Keeps the items that pass a test.                                                  |
| `takeAsyncIterable`    | Yields the first `count` items and closes the source.                              |
| `chunkAsyncIterable`   | Groups items into arrays of `size`.                                                |
| `mergeAsyncIterables`  | Yields items from several sources as they arrive.                                  |
| `toReadableStream`     | Makes a `ReadableStream` from an async iterable.                                   |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/async/package.json      name @sgx4u/async-toolkit, one export ".", scripts
packages/async/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/async/src/utils/        helpers two or more functions share: clamping a delay and racing an abort
packages/async/src/input-sweep.test.ts   the input sweep: every export called with awkward numbers on frozen input
packages/async/src/hostile-input.test.ts   every export finishes a huge count in time
packages/async/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/async/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, and no function mutates its input. A promise rejects only with the error of the work, the abort reason, a `TimeoutError`, or what a callback of the caller throws.
- No HTTP knowledge and no presets: a caller passes `shouldRetry` and `getDelay`.
- Every timer and listener is cleared when the call settles. A wait is clamped by `toDelay` of `utils/delay.util.ts`.
- Tests of time use fake timers.
- Every export has one ordinary argument in `src/input-sweep.test.ts` and one hostile argument in `src/hostile-input.test.ts`.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should `createQueue` and `createLimiter` become one function?** Raised 2026-12-23. Default applied: no; they stay two, and the JSDoc of each links to the other.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status   |
| ------------------------------------------------------------------------------------------------- | ---------- | -------- |
| [async/T-001](./T-001-waiting-and-cancellation.md): Add waiting, promise and cancellation helpers | —          | 🟢 ready |
| [async/T-002](./T-002-locks-and-queues.md): Add locks, a queue and a batcher                      | —          | 🟢 ready |
| [async/T-003](./T-003-async-iterables.md): Add async iterable helpers                             | —          | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/async`](../../../project/async/README.md) that describe this module
