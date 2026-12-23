---
id: http
type: module
code: [packages/http/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">⚙️ HTTP ⚙️</h1>

<h3 align="center">Reads and writes HTTP headers, cookies, statuses, media types, errors and CORS.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **37 functions, the `HttpError` class and `HTTP_STATUS`, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/http`](../../../project/http/README.md).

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

1. **Statuses and errors:** `HTTP_STATUS` and `getStatusText` name a status; `HttpError`, `isHttpError`, `toProblemDetails` and `parseProblemDetails` carry a failure to and from RFC 9457 problem details; `headersToObject` keeps repeated headers.
2. **Media types:** `parseContentType` is the one reader of a media type; `getMimeType`, `getExtension`, `isJsonMimeType`, `isTextMimeType` and `getMimeCategory` answer about one, from a table of common types.
3. **Negotiation:** `parseAcceptHeader`, `negotiateContentType`, `parseAcceptLanguage` and `negotiateLanguage` pick what to send; `parseContentDisposition` and `formatContentDisposition` name a download.
4. **Cookies:** `parseCookieHeader`, `parseSetCookieHeader` and `formatSetCookieHeader`.
5. **Caching and ranges:** `parseCacheControl`, `formatCacheControl`, `isFreshRequest` and `parseRangeHeader`.
6. **Authorization, links and clients:** `parseAuthorizationHeader`, `parseLinkHeader` and `formatLinkHeader` (RFC 8288, the [`Link` header](../../../glossary.md#http-words)), `parseForwardedHeader`, `getClientIpAddress` and `parseUserAgent`.
7. **Browser security:** `getCorsHeaders` and `formatContentSecurityPolicy`.
8. **Retries:** `getRetryAfter` reads a `Retry-After` value as milliseconds, and `getRateLimitReset` returns the longest wait the rate-limit headers of a response ask for. `isRetryableStatus` answers for one fixed list: 408, 425, 429, 500, 502, 503, 504 and 529. `isNetworkError` and `isIdempotentMethod` answer the other two questions of a retry.
9. Nothing throws and nothing mutates its input. A writer gives `undefined` for what would break a header.
10. One entry point, `@sgx4u/http-toolkit`, with tree-shakeable named exports that take their options on each call. HTTP dates come from [`date-time`](../date-time/README.md) and Base64 from [`encoding`](../encoding/README.md).

**Out of scope:** sending requests, and retrying them, which is the [`async`](../async/README.md) package's; storing, signing and encrypting cookies, and sessions; other date work, which is the [`date-time`](../date-time/README.md) package's; checking a URL, which is the [`validate`](../validate/README.md) package's.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/http/package.json      name @sgx4u/http-toolkit, one export ".", scripts
packages/http/src/              one folder per function or class: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/http/src/constants/    HTTP_STATUS
packages/http/src/data/         the MIME, status phrase, cache directive and user agent tables
packages/http/src/utils/        the header text, header source, cookie and Accept readers that several functions use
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
- A writer gives `undefined` for a name or a value that would break its header or add to it: a line break, another control character, or a `;`, `,` or space where the grammar forbids it.
- A reader follows its RFC. Where it differs from the usual npm package for the header, the JSDoc names the difference.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which calls it with awkward values on frozen input and accepts only a return.
- A choice about one function is a `@decision` line in that function's JSDoc ([Function documentation](../../../../CONTRIBUTING.md#function-documentation)), not a Rule here. A Rule and a `@decision` line are decided: only the Owner changes one.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions). [D-003](../../product.md#d-003) says why this work is a package of its own.

<h3 id="d-001">⚖️ http/D-001 · The package is constants and header readers, not a client</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** An HTTP package can wrap `fetch` or stay with the data around a request. A client carries opinions about retries, JSON and errors that the app owns.

**Decision.** The package exports constants, functions that read and write header values, and an `HttpError`. It sends nothing.

**Options.**

- **Constants and header functions** — chosen: they work with any client and any server.
- **A `fetch` wrapper** — rejected: it competes with every app's own client.

**Consequences.**

- A typed `fetch` wrapper can be its own package later, built on this one and on the `async` package.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — How many MIME types does the table hold?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: the types in common use on the web, about 170 extensions, not the full registry.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                                      | Depends on | Status  |
| --------------------------------------------------------------------------------------------------------- | ---------- | ------- |
| [http/T-001](./T-001-statuses-headers-and-errors.md): Add statuses, methods, headers and errors           | —          | ✅ done |
| [http/T-002](./T-002-mime-types.md): Add MIME types                                                       | —          | ✅ done |
| [http/T-003](./T-003-negotiation-and-cookies.md): Add content negotiation and cookies                     | —          | ✅ done |
| [http/T-004](./T-004-caching-ranges-and-authorization.md): Add caching, ranges, authorization and proxies | —          | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/http`](../../../project/http/README.md) that describe this module
