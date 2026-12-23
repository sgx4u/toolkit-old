---
id: cache
type: module
code: [packages/cache/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🗃️ Cache 🗃️</h1>

<h3 align="center">Keeps computed or fetched values in memory, with a size limit, an expiry and shared requests.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **6 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/cache`](../../../project/cache/README.md).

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

Callers keep computed or fetched values in memory with a size limit and an expiry, share one in-flight request, and serve a stale value while a fresh one loads.

1. `createCache` never holds more than `maximumSize` entries or `maximumWeight`, evicts the least recently used one first, never returns a value older than its time to live, removes expired entries without a background timer and calls `onEvict` with the reason: `expired`, `size`, `replaced` or `deleted`. A stored `undefined` is told apart from a miss.
2. `memoizeAsync` caches results by key, and `shareInFlight` caches nothing. Both share one promise between callers who arrive together, and neither caches a rejection.
3. `createExpiringValue` keeps one value, such as an access token, and renews it shortly before it ends, once for all callers.
4. `createStaleWhileRevalidateCache` returns a fresh value directly, returns a stale value at once while it reloads in the background, and loads once for callers who arrive together. A limit says how long a stale value may be served, and a failed reload keeps it and reports the error.
5. `createStorageCache` wraps any storage with `getItem`, `setItem` and `removeItem`, sync or async, given as a value or a function. It stores JSON with an expiry, treats an unreadable entry as missing and reports a full or blocked storage without breaking the caller.
6. One entry point, `@sgx4u/cache-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** network caches such as Redis, HTTP caching, persistence to disk, caches shared between processes, other eviction policies and invalidation by tag; a cache key for a value, which is `hashJson` of the [`json`](../json/README.md) package; the unbounded `memoize` and `once`, which are the [`function`](../function/README.md) package's; limiters and batchers, which are the [`async`](../async/README.md) package's. Also left out: `createLruCache` and `createTtlCache`, which are `createCache` with one argument; `memoizeWithCache`, a second memoizer next to `memoize`; `createLazyValue`, which `once` covers; and `createMemoryStorage`, a `Map` behind three short methods.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/cache/package.json      name @sgx4u/cache-toolkit, one export ".", scripts
packages/cache/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/cache/src/utils/        the store behind the memory caches, the register of running calls, range checks and error reporting
packages/cache/src/types/        the shared-call type of memoizeAsync and shareInFlight
packages/cache/src/input-sweep.test.ts     every export called with awkward numbers on frozen input
packages/cache/src/hostile-input.test.ts   large and damaged stored text, and many entries, finish in time
packages/cache/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/cache/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No background timers: expiry is checked when an entry is read or when the cache is written.
- Time comes from an injectable `now`, by default `Date.now`.
- Every export has one ordinary argument in `src/input-sweep.test.ts`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ cache/D-001 · The caches live in memory and check expiry on use</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** A cache can clean itself with timers or check expiry on access. Timers keep a Node process alive and make tests slow; a network store brings a client dependency.

**Decision.** Every cache lives in memory in one process and checks expiry on read and on write. The only outside storage is an object the caller passes, with the three storage methods.

**Options.**

- **In memory, checked on use** — chosen: no timer to clean up, tests that always give the same result, and no dependency.
- **A sweep timer per cache** — rejected: it holds the process open and needs a `dispose` call that callers forget.
- **Adapters for Redis and others** — rejected: each adapter is a dependency and a job of its own.

**Consequences.**

- An expired entry that is never read again stays in memory until the size limit evicts it or `purgeExpired` is called.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should the caches offer `maximumWeight`, for example bytes, from the first version?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: yes, on `createCache` and `memoizeAsync`, with a `getWeight` from the caller.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on  | Status  |
| ----------------------------------------------------------------------------------------------- | ----------- | ------- |
| [cache/T-001](./T-001-create-the-package.md): Create the cache package with its stores          | —           | ✅ done |
| [cache/T-002](./T-002-cached-calls.md): Add cached and shared calls                             | cache/T-001 | ✅ done |
| [cache/T-003](./T-003-stale-while-revalidate.md): Add stale-while-revalidate and storage caches | cache/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/cache`](../../../project/cache/README.md) that describe this module
