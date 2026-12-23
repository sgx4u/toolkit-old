---
id: async
type: module
code: [packages/async/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ Async ⚙️</h1>

<h3 align="center">Retries, waits, time limits, locks, queues and rate limits for async work, and helpers for async iterables.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **25 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/async`](../../../project/async/README.md).

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers run async work that may fail, hang, overlap or come too fast.

1. `retry` calls a function until it resolves, with exponential backoff between attempts. A caller decides what is retried and may give its own delay, such as from `Retry-After`. `getBackoffDelay` returns that delay, with no jitter, full jitter or equal jitter.
2. `poll` calls a function until its result is the one to wait for. `sleep` waits, `yieldToEventLoop` lets other work run, and `resolveObject` waits for every value of an object.
3. `withTimeout` aborts and rejects work that takes too long. `raceWithSignal` ends a wait on an abort, `onAbort` listens to a signal without a leak, and `isAbortError` and `isTimeoutError` tell why a call ended.
4. `createLimiter` limits how many tasks run at once and how many start in an interval. `createQueue` has priorities and can be paused, cleared and waited for. `createRateLimiter` answers at once whether a key, such as an address, is within its limit.
5. `createSemaphore`, `createMutex` and `createKeyedMutex` keep work from overlapping. `createLatestRunner` lets only the newest call count. `createBatcher` loads the keys of many calls at once.
6. `toAsyncIterable`, `mapAsyncIterable`, `chunkAsyncIterable`, `mergeAsyncIterables`, `timeoutAsyncIterable` and `iteratePages` read a source item by item, and close it when the reader stops early.
7. A promise rejects with the error of the work, unchanged, or with the abort reason. Running out of time is a `TimeoutError`, and a call that a newer one, `cancel` or `clear` ended is an `AbortError`, as the platform names them. A count or an interval that cannot be right is a `RangeError`, and a negative wait is `0`. Nothing mutates its input.
8. One entry point, `@sgx4u/async-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** what the platform has, such as `AbortSignal.any`, `AbortSignal.timeout`, `Promise.withResolvers` and `ReadableStream.from`; locks and limits shared by several processes; HTTP, so reading a status or a header is the [`http`](../http/README.md) package's; presets for one provider; circuit breakers and caches.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/async/package.json      name @sgx4u/async-toolkit, one export ".", scripts
packages/async/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/async/src/utils/        helpers two or more functions share: waiting, clamping, errors, and closing an iterator
packages/async/src/types/        the source type the async iterable functions share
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
- Types are the contract: no run-time check of a typed argument, and no function mutates its input. A promise rejects only with the error of the work, the abort reason, an `AbortError` or `TimeoutError`, or what a callback of the caller throws. A `RangeError` says that a count is not a positive integer or `Infinity`, that the `interval` of a limit is not above 0, that `loadMany` of `createBatcher` gave the wrong number of results, or that `iteratePages` got the same cursor twice.
- A function that waits by itself takes a `signal`. `createBatcher` is the exception: its `wait` only collects the keys of one batch, and a caller ends their own wait with `raceWithSignal`. A function that reads a source ends when the source or the loop does. Each removes its listeners and timers when it settles.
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

- ✅ **Q-001 — Should `createQueue` and `createLimiter` become one function?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: no; they stay two, and the JSDoc of each links to the other.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                              | Depends on | Status  |
| ------------------------------------------------------------------------------------------------- | ---------- | ------- |
| [async/T-001](./T-001-waiting-and-cancellation.md): Add waiting, promise and cancellation helpers | —          | ✅ done |
| [async/T-002](./T-002-locks-and-queues.md): Add locks, a queue and a batcher                      | —          | ✅ done |
| [async/T-003](./T-003-async-iterables.md): Add async iterable helpers                             | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/async`](../../../project/async/README.md) that describe this module
