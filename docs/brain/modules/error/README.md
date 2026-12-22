---
id: error
type: module
code: [packages/error/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🚨 Error 🚨</h1>

<h3 align="center">Turns any thrown value into an error, returns typed results, and writes errors as JSON.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/error` does not exist. This page is the plan for `@sgx4u/error-toolkit`: what it must do, its 35 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers handle failure in one way: any thrown value becomes a real `Error`, a function can return a typed result instead of throwing, and an error can cross a network or a log as plain JSON and come back.

1. `toError` returns an `Error` for any thrown value, keeps an `Error` as it is, and never throws itself.
2. `attempt` and `attemptAsync` return `{ ok: true, value }` or `{ ok: false, error }`, and the type narrows on `ok`.
3. The result helpers (`mapResult`, `chainResult`, `unwrapOr`, `combineResults`) never throw, except `unwrap` on a failure.
4. `invariant`, `assertDefined` and `assertNever` throw an error with the given message and narrow the type for the code after them.
5. `serializeError` returns JSON-safe data with `name`, `message`, `code`, the cause chain and aggregated errors, survives circular references, and leaves the stack out unless asked; `deserializeError` rebuilds an `Error` from it.
6. `createErrorClass` returns a class with a fixed `name` and `code`, typed `details`, and an `is` guard.

**Out of scope:** HTTP errors and problem details, which are planned for [`http`](../http/README.md); retry, which is the [`async`](../async/README.md) package's; schema validation; error reporting services.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

35 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="normalizing">🔹 Normalizing</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                  | What it does                                                        |
| ----------------------- | ------------------------------------------------------------------- |
| `toError`               | Turns any thrown value into an `Error`.                             |
| `isError`               | Type guard for an error from any realm.                             |
| `isErrorWithCode`       | Type guard for an error with a string or number `code`.             |
| `getErrorMessage`       | Returns a readable message for any thrown value.                    |
| `wrapError`             | Returns a new error with a message and the original as `cause`.     |
| `getErrorCauses`        | Lists the cause chain, the outer error first, and stops at a cycle. |
| `getRootCause`          | Returns the innermost cause.                                        |
| `findCause`             | Returns the first cause that matches a class or a test.             |
| `flattenAggregateError` | Lists every error inside nested `AggregateError`s.                  |

<h3 id="assertions">🔹 Assertions</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export          | What it does                                                                 |
| --------------- | ---------------------------------------------------------------------------- |
| `invariant`     | Throws when a condition is false and narrows the type when it is true.       |
| `assertDefined` | Throws on `null` or `undefined` and narrows them away.                       |
| `assertNever`   | Throws on a value that should be impossible, for exhaustive `switch` checks. |
| `assertType`    | Throws when a type guard fails and narrows to the guarded type.              |
| `ensure`        | Returns the value when it is defined and throws otherwise.                   |

<h3 id="results">🔹 Results</h3>

Built by [T-002](./T-002-results.md).

| Export           | What it does                                                                 |
| ---------------- | ---------------------------------------------------------------------------- |
| `ok`             | Creates a success result.                                                    |
| `failure`        | Creates a failure result.                                                    |
| `isOk`           | Type guard for a success.                                                    |
| `isFailure`      | Type guard for a failure.                                                    |
| `attempt`        | Runs a function and returns its value or its error as a result.              |
| `attemptAsync`   | The same for an async function or a promise.                                 |
| `unwrap`         | Returns the value, or throws the error.                                      |
| `unwrapOr`       | Returns the value, or a fallback.                                            |
| `mapResult`      | Changes the value of a success.                                              |
| `mapFailure`     | Changes the error of a failure.                                              |
| `chainResult`    | Runs the next result-returning step on a success.                            |
| `matchResult`    | Calls one of two handlers and returns its answer.                            |
| `combineResults` | Turns many results into one: all values, or the first error (or all errors). |

<h3 id="serializing">🔹 Serializing</h3>

Built by [T-003](./T-003-serializing-and-classes.md).

| Export              | What it does                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| `serializeError`    | Returns JSON-safe data for an error, with causes and aggregated errors. |
| `deserializeError`  | Rebuilds an `Error` from that data.                                     |
| `formatError`       | Returns multi-line text with the cause chain, for logs.                 |
| `isSerializedError` | Type guard for the serialized shape.                                    |

<h3 id="error-classes">🔹 Error classes</h3>

Built by [T-003](./T-003-serializing-and-classes.md).

| Export                | What it does                                                              |
| --------------------- | ------------------------------------------------------------------------- |
| `createErrorClass`    | Creates an error class with a fixed `name`, a `code` and typed `details`. |
| `isErrorOfClass`      | True when an error has the name and code of a class, across realms.       |
| `NotImplementedError` | The error for a code path that is not written yet.                        |
| `UnreachableError`    | The error `assertNever` throws.                                           |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/error/    not created yet; error/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/error-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No function throws on a strange input, except the assertions and `unwrap`, whose job is to throw.
- A serialized error never includes the stack by default, and never a property whose key looks like a secret, such as `password`, `token`, `authorization` or `cookie`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ error/D-001 · A result is a plain object `{ ok, value }` or `{ ok, error }`</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** A result type can be a class with methods or a plain object with helper functions.

**Decision.** A result is a plain object with the boolean `ok` and either `value` or `error`. Everything else is a standalone function.

**Options.**

- **Plain object and functions** — preferred: it survives JSON, a bundler drops what is not used, and it narrows with a plain `if (result.ok)`.
- **A class with `map` and `unwrap` methods** — a bundler cannot drop methods and the value does not survive JSON.
- **A tuple `[error, value]`** — the order is easy to swap, and a failure with an `undefined` error is ambiguous.

**Consequences.**

- Other packages may return this shape later; that is a decision of each package.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                                   | Depends on  | Status   |
| ------------------------------------------------------------------------------------------------------ | ----------- | -------- |
| [error/T-001](./T-001-create-the-package.md): Create the error package with normalizing and assertions | —           | 🟢 ready |
| [error/T-002](./T-002-results.md): Add typed results                                                   | error/T-001 | ⬜ todo  |
| [error/T-003](./T-003-serializing-and-classes.md): Add error serializing and error classes             | error/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; error/T-001 writes `docs/project/error/`
