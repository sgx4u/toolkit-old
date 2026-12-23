---
id: function
type: module
code: [packages/function/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🎛️ Function 🎛️</h1>

<h3 align="center">Controls when a function runs, keeps its results and passes a value through functions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **11 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/function`](../../../project/function/README.md).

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

Callers control when and how often a function runs, keep its results, and pass a value through several functions, with full types on every wrapper.

1. `debounce` and `throttle` return a function with `cancel`, `flush` and `isPending`, honour `leading` and `trailing`, and keep the parameter types of the wrapped function; `debounce` also has `maximumWait`. `throttleByAnimationFrame` has the same three methods and runs once per frame.
2. `debounceAsync` settles every waiting call with the result of the run that serves it, `debounceByKey` has a timer for each key, and `collectCalls` hands the items of many calls to one run.
3. `memoize` keeps a result by the only argument, or by `getKey`, in a `Map` the caller can read and clear; `memoizeLatest` keeps the last call only; `once` returns the first result on every later call. None of them keeps a throw or a rejected promise. These three and `debounceAsync` return the type of the function they are given, so generics and overloads stay; `debounce`, `throttle`, `throttleByAnimationFrame` and `debounceByKey` return something else and keep its parameter types; `collectCalls` takes one item of the list.
4. `pipe` types each step against the step before it, and `pipeAsync` accepts async steps.
5. An argument that would give a wrong result, such as a negative `wait`, is a `RangeError`. So is, for `memoize` without `getKey`, a function whose `length` is over 1, or a call with a second argument that no array method added; its types also refuse a second parameter, even an optional or defaulted one, or a rest parameter.
6. One entry point, `@sgx4u/function-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** `tap`, `callAfter`, `callBefore`, `callAtMost`, `compose`, `partialRight`, `curry`, `flipArguments`, `limitArguments` and `spreadArguments`, each of which is a short expression or rarely needed ([Q-001](#open-questions)); caches with a size limit or an expiry, which are the [`cache`](../cache/README.md) package's; waiting, retries, queues, locks, batched loading of values by key and calling off older calls, which are the [`async`](../async/README.md) package's; combining predicates, which is the [`boolean`](../boolean/README.md) package's; `partial`, because `bind` does it.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/function/package.json      name @sgx4u/function-toolkit, one export ".", scripts
packages/function/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/function/src/types/        the type of a delayed function and the type of any function
packages/function/src/utils/        the debounce timers, the wait checks and the dropping of rejected results
packages/function/src/input-sweep.test.ts   the input sweep: every export called with awkward numbers on frozen arguments
packages/function/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/function/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No runtime dependency. A wrapper is typed from the function it wraps. `once`, `memoize`, `memoizeLatest` and `debounceAsync` have its type; `debounce`, `throttle`, `throttleByAnimationFrame` and `debounceByKey` keep its `this` and parameter types; `collectCalls` takes one item of its list and calls it with no `this`.
- Timers go through `setTimeout` and `clearTimeout` only, so fake timers drive every test. The one exception is `throttleByAnimationFrame`, which uses `requestAnimationFrame` where there is one, with `setTimeout` as the fallback.
- Every export has one ordinary argument in `src/input-sweep.test.ts`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ function/D-001 · The package holds wrappers only, with an unbounded `memoize`</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** Debounce, throttle, memoize and compose have no home in the toolkit. A cache with limits is the [`cache`](../cache/README.md) package's.

**Decision.** The package exports function wrappers with no runtime dependency. `memoize` keeps every result in a `Map` the caller can clear; a caller who needs a size limit or an expiry uses the `cache` package.

**Options.**

- **Wrappers only, unbounded `memoize`** — chosen: each package has one job.
- **A `memoize` with size and expiry options here** — rejected: it copies the logic of the `cache` package.

**Consequences.**

- The `cache` package offers `memoizeAsync`, which caches the results of async functions only.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ⬜ **Q-001 — Should any of the planned exports that are left out be built?** Raised 2026-12-23. The plan's Goal promised `compose`, `curry`, `partialRight`, `flipArguments` and `limitArguments`, and its list also had `tap`, `callAfter`, `callBefore`, `callAtMost` and `spreadArguments`. Default: they stay out. Each is one expression, such as an arrow function for `partialRight`, or rare, and `curry` loses generics, overloads and optional arguments.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                           | Depends on     | Status  |
| ---------------------------------------------------------------------------------------------- | -------------- | ------- |
| [function/T-001](./T-001-create-the-package.md): Create the function package with call control | —              | ✅ done |
| [function/T-002](./T-002-rate-control.md): Add debounce and throttle                           | function/T-001 | ✅ done |
| [function/T-003](./T-003-composition.md): Add function composition                             | function/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/function`](../../../project/function/README.md) that describe this module
