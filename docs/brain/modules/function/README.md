---
id: function
type: module
code: [packages/function/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🎛️ Function 🎛️</h1>

<h3 align="center">Controls when a function runs, caches its results and builds functions from functions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/function` does not exist. This page is the plan for `@sgx4u/function-toolkit`: what it must do, its 18 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers control when and how often a function runs, cache its results, and build new functions from old ones, with full types on every wrapper.

1. `debounce` and `throttle` return a function with `cancel`, `flush` and `isPending`, honour `leading`, `trailing` and `maximumWait`, and keep the parameter and return types of the wrapped function.
2. `memoize` caches by the first argument, or by `getKey`, in a store the caller can read and clear; `once` runs its function a single time and returns the first result on every later call.
3. `pipe` and `compose` type each step against the step before it, and `pipeAsync` accepts async steps.
4. `curry`, `partialRight`, `flipArguments` and `limitArguments` return typed functions and never change the wrapped function.

**Out of scope:** caches with a size limit or an expiry, which are planned for [`cache`](../cache/README.md); retry, timeouts, queues and locks, which are the [`async`](../async/README.md) package's; combining predicates, which is the [`boolean`](../boolean/README.md) package's; `partial`, because `bind` does it.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

18 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="basics">🔹 Basics</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export | What it does                                                     |
| ------ | ---------------------------------------------------------------- |
| `tap`  | Runs a side effect with a value and returns the value unchanged. |

<h3 id="call-control">🔹 Call control</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export       | What it does                                                                               |
| ------------ | ------------------------------------------------------------------------------------------ |
| `once`       | Runs the function on the first call only, returns that result afterwards, and has `reset`. |
| `memoize`    | Caches results by key, with `getKey`, and exposes `cache` and `clear`.                     |
| `callAfter`  | Starts calling the function from the nth call on.                                          |
| `callBefore` | Calls the function until the nth call, then returns the last result.                       |
| `callAtMost` | Calls the function at most `count` times.                                                  |

<h3 id="rate-control">🔹 Rate control</h3>

Built by [T-002](./T-002-rate-control.md).

| Export                     | What it does                                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `debounce`                 | Delays a call until `wait` milliseconds pass with no new call; options `leading`, `trailing`, `maximumWait`; methods `cancel`, `flush`, `isPending`. |
| `throttle`                 | Lets at most one call through per `interval`; options `leading`, `trailing`; methods `cancel`, `flush`.                                              |
| `debounceAsync`            | Debounces an async function and resolves every waiting caller with the result of the call that ran.                                                  |
| `throttleByAnimationFrame` | Lets one call through per animation frame, and falls back to a 16 ms timer where there are no frames.                                                |

<h3 id="composition">🔹 Composition</h3>

Built by [T-003](./T-003-composition.md).

| Export            | What it does                                                              |
| ----------------- | ------------------------------------------------------------------------- |
| `pipe`            | Passes a value through functions from left to right.                      |
| `pipeAsync`       | The same as `pipe`, awaiting each step.                                   |
| `compose`         | Builds one function from several, applied right to left.                  |
| `partialRight`    | Fixes the trailing arguments of a function.                               |
| `curry`           | Turns a function of several arguments into a chain of one-argument calls. |
| `flipArguments`   | Reverses the order of a function's arguments.                             |
| `limitArguments`  | Calls the function with only the first `count` arguments.                 |
| `spreadArguments` | Turns a function of several arguments into one that takes an array.       |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/function/    not created yet; function/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/function-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No runtime dependency. A wrapper keeps `this`, the parameter types and the return type of the function it wraps.
- Timers go through `setTimeout` and `clearTimeout` only, so fake timers drive every test.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ function/D-001 · The package holds wrappers only, with an unbounded `memoize`</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** Debounce, throttle, memoize and compose have no home in the toolkit. A cache with limits is planned as its own package.

**Decision.** The package exports function wrappers with no runtime dependency. `memoize` keeps every result in a `Map` the caller can clear; a caller who needs a size limit or an expiry uses the `cache` package.

**Options.**

- **Wrappers only, unbounded `memoize`** — preferred: each package has one job.
- **A `memoize` with size and expiry options here** — it copies the logic of the `cache` package.

**Consequences.**

- The `cache` package offers a memoize with limits under another name, `memoizeWithCache`.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                           | Depends on     | Status   |
| ---------------------------------------------------------------------------------------------- | -------------- | -------- |
| [function/T-001](./T-001-create-the-package.md): Create the function package with call control | —              | 🟢 ready |
| [function/T-002](./T-002-rate-control.md): Add debounce and throttle                           | function/T-001 | ⬜ todo  |
| [function/T-003](./T-003-composition.md): Add function composition                             | function/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; function/T-001 writes `docs/project/function/`
