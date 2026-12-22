---
id: http
type: module
code: [packages/http/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ HTTP ⚙️</h1>

<h3 align="center">Reads HTTP headers and statuses: Accept-Language, Link, Retry-After and rate limits.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **6 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/http`](../../../project/http/README.md).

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

1. `parseAcceptLanguage` reads an `Accept-Language` value as language ranges, best first.
2. `negotiateLanguage` picks the best of the languages an application supports, and respects `q=0`.
3. `parseLinkHeader` reads a [`Link` header](../../../glossary.md#http-words) by RFC 8288, as pagination links use it.
4. `getRetryAfter` reads a `Retry-After` value as milliseconds, and `getRateLimitReset` returns the longest wait the rate-limit headers of a response ask for.
5. `isRetryableStatus` answers for one fixed list: 408, 425, 429, 500, 502, 503, 504 and 529.
6. Nothing throws and nothing mutates its input.
7. One entry point, `@sgx4u/http-toolkit`, with tree-shakeable named exports that take their options on each call, and no dependencies.

**Out of scope:** sending requests, and retrying them, which is the [`async`](../async/README.md) package's; cookies; dates beyond the HTTP date of `Retry-After`, which are the [`date-time`](../date-time/README.md) package's; checking a URL, which is the [`validate`](../validate/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/http/package.json      name @sgx4u/http-toolkit, one export ".", scripts
packages/http/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/http/src/input-sweep.test.ts   the input sweep: every export called with awkward values on frozen input
packages/http/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/http/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/http/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill: one folder per function with its `.ts` and `.test.ts`, and `.type.ts` when it has a public type, JSDoc on every function written to the [Function documentation](../../../../CONTRIBUTING.md#function-documentation) standard, a row in `FUNCTIONS.md` (`pnpm functions` writes it), declarations in top-down order.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`. Size limits are fitted under [verification/D-005](../verification/README.md#d-005).
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Types are the contract: no run-time check of a typed argument, no function throws, and no function mutates its input.
- A reader follows its RFC. Where it differs from the usual npm package for the header, the JSDoc names the difference.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

No tasks yet.

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/http`](../../../project/http/README.md) that describe this module
