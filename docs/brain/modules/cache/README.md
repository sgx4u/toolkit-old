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
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/cache` does not exist. This page is the plan for `@sgx4u/cache-toolkit`: what it must do, its 11 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers keep computed or fetched values in memory with a size limit and an expiry, share one in-flight request, and serve a stale value while a fresh one loads.

1. `createLruCache` never holds more than `maximumSize` entries (or `maximumWeight`), evicts the least recently used one first, and calls `onEvict` with the reason.
2. `createTtlCache` never returns an entry older than its time to live, with a clock the caller can inject, and removes expired entries without a background timer.
3. `memoizeWithCache` and `memoizeAsync` cache by a key; the async form shares one promise between concurrent callers and does not cache a rejection.
4. `createStaleWhileRevalidateCache` returns a fresh value directly, returns a stale value at once while it reloads in the background, and loads once for callers who arrive together.
5. `createStorageCache` wraps any storage with `getItem`, `setItem` and `removeItem`, stores JSON with an expiry, and treats an unreadable entry as missing.

**Out of scope:** network caches such as Redis, HTTP caching, persistence to disk, caches shared between processes, other eviction policies; a cache key for a value, which is `hashJson` of the [`json`](../json/README.md) package; the unbounded `memoize`, which is planned for [`function`](../function/README.md).
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

11 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="stores">🔹 Stores</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export           | What it does                                                                          |
| ---------------- | ------------------------------------------------------------------------------------- |
| `createLruCache` | A cache with a size or weight limit that evicts the least recently used entry.        |
| `createTtlCache` | A cache whose entries expire, with an optional size limit and per-entry time to live. |
| `createCache`    | One cache with both limits: `maximumSize`, `timeToLive`, `onEvict` and `now`.         |

<h3 id="cached-calls">🔹 Cached calls</h3>

Built by [T-002](./T-002-cached-calls.md).

| Export                | What it does                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `memoizeWithCache`    | Caches a function's results in a cache with limits, by `getKey`.                           |
| `memoizeAsync`        | Caches an async function's results, shares in-flight calls and drops rejections.           |
| `shareInFlight`       | Makes concurrent calls with the same key share one promise, with no caching afterwards.    |
| `createLazyValue`     | Computes one value on first use and keeps it; has `reset`.                                 |
| `createExpiringValue` | Keeps one loaded value, such as an access token, and reloads it shortly before it expires. |

<h3 id="stalewhilerevalidate-and-storage">🔹 Stale-while-revalidate and storage</h3>

Built by [T-003](./T-003-stale-while-revalidate.md).

| Export                            | What it does                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| `createStaleWhileRevalidateCache` | Serves fresh values, serves stale values while reloading, and has `invalidate` and `prime`. |
| `createStorageCache`              | Adds expiry and JSON to a storage object such as `localStorage`.                            |
| `createMemoryStorage`             | An in-memory object with the storage methods, for tests and servers.                        |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/cache/    not created yet; cache/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/cache-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No background timers: expiry is checked when an entry is read or when the cache is written.
- Time comes from an injectable `now`, by default `Date.now`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ cache/D-001 · The caches live in memory and check expiry on use</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** A cache can clean itself with timers or check expiry on access. Timers keep a Node process alive and make tests slow; a network store brings a client dependency.

**Decision.** Every cache lives in memory in one process and checks expiry on read and on write. The only outside storage is an object the caller passes, with the three storage methods.

**Options.**

- **In memory, checked on use** — preferred: no timer to clean up, tests that always give the same result, and no dependency.
- **A sweep timer per cache** — it holds the process open and needs a `dispose` call that callers forget.
- **Adapters for Redis and others** — each adapter is a dependency and a job of its own.

**Consequences.**

- An expired entry that is never read again stays in memory until the size limit evicts it or `purgeExpired` is called.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should the caches offer `maximumWeight`, for example bytes, from the first version?** Raised 2026-12-23. Default applied: yes, on `createLruCache` only, with a `getWeight` from the caller.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on  | Status   |
| ----------------------------------------------------------------------------------------------- | ----------- | -------- |
| [cache/T-001](./T-001-create-the-package.md): Create the cache package with its stores          | —           | 🟢 ready |
| [cache/T-002](./T-002-cached-calls.md): Add cached and shared calls                             | cache/T-001 | ⬜ todo  |
| [cache/T-003](./T-003-stale-while-revalidate.md): Add stale-while-revalidate and storage caches | cache/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; cache/T-001 writes `docs/project/cache/`
