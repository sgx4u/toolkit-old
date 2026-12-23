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
</p>
</div>

<br />

> [!NOTE]
> **17 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/error`](../../../project/error/README.md).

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

Callers handle failure in one way: any thrown value becomes a real `Error`, a function can return a typed result instead of throwing, and an error can cross a network or a log as plain JSON and come back.

1. `toError` returns an `Error` for any thrown value, keeps an `Error` as it is, and never throws itself. `getErrorMessage` reads an error and the common error bodies of APIs.
2. `isErrorWithCode`, `getErrorCauses`, `findCause` and `flattenAggregateError` read what an error holds: its code, its cause chain and its aggregated errors.
3. `attempt` and `attemptAsync` return `{ ok: true, value }` or `{ ok: false, error }`, and the type narrows on `ok`. Given error classes, they catch only those and throw the rest on. `combineResults` turns many results into one, and `unwrap` returns a value or throws.
4. `invariant`, `ensure` and `assertNever` throw an error with the given message and narrow the type.
5. `serializeError` returns JSON-safe data with `name`, `message`, `code`, the cause chain, aggregated errors and own properties, marks cycles, stops at a depth, and leaves the stack out unless asked; `deserializeError` rebuilds an `Error` from it, and `formatError` writes it as text.
6. `createErrorClass` returns a class with a fixed `name` and `code`, typed `details`, and an `is` guard.
7. One entry point, `@sgx4u/error-toolkit`, with tree-shakeable named exports and no dependencies.

**Out of scope:** HTTP errors and building or parsing problem details, which are in [`http`](../http/README.md) (`toProblemDetails`, `parseProblemDetails`), and telling a failed `fetch` from a bug, which is `isNetworkError` there; retry, which is the [`async`](../async/README.md) package's; schema validation; error reporting services; parsing stack frames. A helper that one expression does is left out: `isError` (`instanceof`, or `Error.isError` in new engines), `wrapError` (`new Error(message, { cause })`), the root cause (the last of `getErrorCauses`), `assertDefined` and `assertType` (`invariant`), `ok`, `failure`, `isOk`, `isFailure`, `unwrapOr`, `mapResult`, `mapFailure`, `chainResult` and `matchResult` (`result.ok`), `isSerializedError` (`deserializeError` answers `undefined`), `isErrorOfClass` (the `is` guard), and classes for "not implemented" and "unreachable".
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/error/package.json      name @sgx4u/error-toolkit, one export ".", scripts
packages/error/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/error/src/types/        the result and error class types several functions share
packages/error/src/utils/        reading a value safely, the JSON copy, describing a value, a failure
packages/error/src/input-sweep.test.ts     the input sweep: every export called with awkward values
packages/error/src/hostile-input.test.ts   the functions that read outside data finish a huge one in time
packages/error/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/error/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- No function throws on a strange input, except the assertions, `unwrap`, what `attempt` and `attemptAsync` were not asked to catch, and a `RangeError` for a `maxDepth` that cannot be used.
- A serialized error never includes the stack by default, and never a property whose key looks like a secret, such as `password`, `token`, `authorization` or `cookie`. The names are in `utils/json.util.ts`; neither `redact` nor `object` exports such a list.
- `invariant` and `ensure` take the condition or value and the message as two arguments, so that TypeScript can narrow.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ error/D-001 · A result is a plain object `{ ok, value }` or `{ ok, error }`</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** A result type can be a class with methods or a plain object with helper functions.

**Decision.** A result is a plain object with the boolean `ok` and either `value` or `error`. Everything else is a standalone function.

**Options.**

- **Plain object and functions** — chosen: it survives JSON, a bundler drops what is not used, and it narrows with a plain `if (result.ok)`.
- **A class with `map` and `unwrap` methods** — rejected: a bundler cannot drop methods and the value does not survive JSON.
- **A tuple `[error, value]`** — rejected: the order is easy to swap, and a failure with an `undefined` error is ambiguous.

**Consequences.**

- A failure that holds an `Error` does not survive JSON, which writes an `Error` as `{}`; `serializeError` is the way to send one.
- Other packages may return this shape later; that is a decision of each package.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                                   | Depends on  | Status  |
| ------------------------------------------------------------------------------------------------------ | ----------- | ------- |
| [error/T-001](./T-001-create-the-package.md): Create the error package with normalizing and assertions | —           | ✅ done |
| [error/T-002](./T-002-results.md): Add typed results                                                   | error/T-001 | ✅ done |
| [error/T-003](./T-003-serializing-and-classes.md): Add error serializing and error classes             | error/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/error`](../../../project/error/README.md) that describe this module
