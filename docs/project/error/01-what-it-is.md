<div align="center">
<h1 align="center">🚨 What @sgx4u/error-toolkit Is 🚨</h1>

<h3 align="center">What it is for, and what it leaves out.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/OVERVIEW-7c3aed?style=for-the-badge&labelColor=353535" alt="Overview" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [The problem](#problem)
- [What is in it](#contents)
- [What it leaves out](#leaves-out)

<br />

<h2 id="problem">❓ The problem</h2>

JavaScript can throw anything: a text, a number, a plain object. A `catch` block gets `unknown`. A cause hides under an error, a `TypeError` from a typo looks like an expected failure, and `JSON.stringify` writes an `Error` as `{}`. Every app writes the same few helpers for this.

<br />

<h2 id="contents">🧰 What is in it</h2>

- **Thrown values** — `toError`, `getErrorMessage`, `isErrorWithCode`, `getErrorCauses`, `findCause` and `flattenAggregateError`.
- **Assertions** — `invariant`, `ensure` and `assertNever`.
- **Results** — `attempt`, `attemptAsync`, `unwrap` and `combineResults`.
- **Serializing** — `serializeError`, `deserializeError` and `formatError`.
- **Error classes** — `createErrorClass`.

<br />

<h2 id="leaves-out">🚫 What it leaves out</h2>

What one expression does has no function:

- `value instanceof Error` tells an error, and `new Error(message, { cause })` wraps one.
- The last item of `getErrorCauses` is the root cause.
- `invariant(value != null, message)` asserts that a value is there.
- A result is written as `{ ok: true, value }` or `{ ok: false, error }`, and `result.ok` tells which. A fallback or a mapping is one conditional.

HTTP errors and problem details are not here, and neither is telling a failed `fetch` from a bug: [`isNetworkError`](../../../packages/http/README.md) of the http package does that. Retrying is the [async](../async/README.md) package's. Parsing stack frames and reporting errors to a service are left to such services.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md">Next: How it works →</a>
</p>
