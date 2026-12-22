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
- [Planned exports](#planned-exports)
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

<h2 id="planned-exports">🧰 Planned exports</h2>

51 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

The work here covers cookies, which **Out of scope** leaves out now; the task that builds them moves them into the Goal.

Rules for this work, beside the [Rules](#rules) of the package:

- No function sends a request, and none throws on a header that came from the network: a malformed header is `undefined`.
- A writer refuses a name or a value with a control character, `;`, `,` or a line break where the grammar forbids it, so a caller cannot inject a header.
- The MIME table is data in its own file, written by a script from a pinned source, never edited by hand.
- HTTP dates come from the [`date-time`](../date-time/README.md) package and Base64 from [`encoding`](../encoding/README.md).

<h3 id="status-codes">🔹 Status codes</h3>

Built by [T-001](./T-001-statuses-headers-and-errors.md).

| Export                  | What it does                                                           |
| ----------------------- | ---------------------------------------------------------------------- |
| `HTTP_STATUS`           | Every registered status code by name, such as `HTTP_STATUS.NOT_FOUND`. |
| `getStatusText`         | Returns the reason phrase of a status code.                            |
| `isInformationalStatus` | True for 100 to 199.                                                   |
| `isSuccessStatus`       | True for 200 to 299.                                                   |
| `isRedirectStatus`      | True for 300 to 399.                                                   |
| `isClientErrorStatus`   | True for 400 to 499.                                                   |
| `isServerErrorStatus`   | True for 500 to 599.                                                   |
| `isEmptyBodyStatus`     | True for a status whose response has no body (101, 204, 205, 304).     |

<h3 id="methods-and-headers">🔹 Methods and headers</h3>

Built by [T-001](./T-001-statuses-headers-and-errors.md).

| Export                | What it does                                                           |
| --------------------- | ---------------------------------------------------------------------- |
| `HTTP_METHODS`        | The method names.                                                      |
| `HTTP_HEADERS`        | The standard header names, in their canonical casing.                  |
| `isSafeMethod`        | True for a method that does not change state.                          |
| `isIdempotentMethod`  | True for a method that may be repeated.                                |
| `normalizeHeaderName` | Returns the lower-case name of a header.                               |
| `headersToObject`     | Turns `Headers` or pairs into a plain object, keeping repeated values. |
| `mergeHeaders`        | Merges header sets, the later one winning, into a new `Headers`.       |

<h3 id="errors">🔹 Errors</h3>

Built by [T-001](./T-001-statuses-headers-and-errors.md).

| Export                | What it does                                                   |
| --------------------- | -------------------------------------------------------------- |
| `HttpError`           | An error with `status`, `statusText`, `headers` and `details`. |
| `createHttpError`     | Creates an `HttpError` from a status code or a `Response`.     |
| `isHttpError`         | Type guard, also across realms.                                |
| `toProblemDetails`    | Writes an error as an RFC 9457 problem details object.         |
| `parseProblemDetails` | Reads a problem details body, or returns `undefined`.          |

<h3 id="mime-types">🔹 MIME types</h3>

Built by [T-002](./T-002-mime-types.md).

| Export            | What it does                                                                         |
| ----------------- | ------------------------------------------------------------------------------------ |
| `MIME_TYPES`      | The common types by name, such as `MIME_TYPES.JSON`.                                 |
| `getMimeType`     | Returns the type for a file name or an extension.                                    |
| `getExtension`    | Returns the usual extension for a type.                                              |
| `parseMimeType`   | Returns the type, subtype, suffix and parameters.                                    |
| `isTextMimeType`  | True for types that are text, including JSON and XML types.                          |
| `isJsonMimeType`  | True for `application/json` and every `+json` type.                                  |
| `getMimeCategory` | Returns `image`, `video`, `audio`, `text`, `font`, `document`, `archive` or `other`. |

<h3 id="content-negotiation">🔹 Content negotiation</h3>

Built by [T-003](./T-003-negotiation-and-cookies.md).

| Export                     | What it does                                                                     |
| -------------------------- | -------------------------------------------------------------------------------- |
| `parseContentType`         | Returns the media type, `charset` and `boundary`.                                |
| `formatContentType`        | Writes a `Content-Type` value.                                                   |
| `parseAcceptHeader`        | Returns the accepted types, best first.                                          |
| `negotiateContentType`     | Picks the best of the types a server offers.                                     |
| `parseContentDisposition`  | Returns the disposition and the file name, also the encoded `filename*`.         |
| `formatContentDisposition` | Writes a `Content-Disposition` value with a safe ASCII and an encoded file name. |

<h3 id="cookies">🔹 Cookies</h3>

Built by [T-003](./T-003-negotiation-and-cookies.md).

| Export                  | What it does                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `parseCookieHeader`     | Returns the cookies of a request `Cookie` header.                                                                           |
| `parseSetCookieHeader`  | Returns the name, value and attributes of one `Set-Cookie` value.                                                           |
| `formatSetCookieHeader` | Writes a `Set-Cookie` value with `maxAge`, `expires`, `domain`, `path`, `secure`, `httpOnly`, `sameSite` and `partitioned`. |
| `splitSetCookieHeader`  | Splits a joined `Set-Cookie` string into its cookies.                                                                       |
| `formatCookieHeader`    | Writes a request `Cookie` header from an object.                                                                            |
| `createExpiredCookie`   | Writes the `Set-Cookie` value that deletes a cookie.                                                                        |

<h3 id="caching-and-ranges">🔹 Caching and ranges</h3>

Built by [T-004](./T-004-caching-ranges-and-authorization.md).

| Export               | What it does                                                                      |
| -------------------- | --------------------------------------------------------------------------------- |
| `parseCacheControl`  | Returns the directives of a `Cache-Control` header.                               |
| `formatCacheControl` | Writes a `Cache-Control` header from typed directives.                            |
| `parseEntityTag`     | Returns the value and the weak flag of an `ETag`.                                 |
| `formatEntityTag`    | Writes an `ETag` value.                                                           |
| `isFreshRequest`     | True when `If-None-Match` or `If-Modified-Since` says the client copy is current. |
| `parseRangeHeader`   | Returns the byte ranges for a body of a known size.                               |
| `formatContentRange` | Writes a `Content-Range` value.                                                   |

<h3 id="authorization-links-and-proxies">🔹 Authorization, links and proxies</h3>

Built by [T-004](./T-004-caching-ranges-and-authorization.md).

| Export                     | What it does                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `parseAuthorizationHeader` | Returns the scheme and the credentials, with Basic decoded.                                                  |
| `formatBasicAuthorization` | Writes a Basic `Authorization` value.                                                                        |
| `formatLinkHeader`         | Writes a `Link` header.                                                                                      |
| `parseForwardedHeader`     | Returns the hops of a `Forwarded` header.                                                                    |
| `getClientIpAddress`       | Returns the client address from `Forwarded` or `X-Forwarded-For`, trusting only the given number of proxies. |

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

<h3 id="d-001">⚖️ http/D-001 · The package is constants and header readers, not a client</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** An HTTP package can wrap `fetch` or stay with the data around a request. A client carries opinions about retries, JSON and errors that the app owns.

**Decision.** The package exports constants, functions that read and write header values, and an `HttpError`. It sends nothing.

**Options.**

- **Constants and header functions** — preferred: they work with any client and any server.
- **A `fetch` wrapper** — it competes with every app's own client.

**Consequences.**

- A typed `fetch` wrapper can be its own package later, built on this one and on the `async` package.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — How many MIME types does the table hold?** Raised 2026-12-23. Default applied: the types in common use on the web, about 150 extensions, not the full registry.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                                      | Depends on | Status   |
| --------------------------------------------------------------------------------------------------------- | ---------- | -------- |
| [http/T-001](./T-001-statuses-headers-and-errors.md): Add statuses, methods, headers and errors           | —          | 🟢 ready |
| [http/T-002](./T-002-mime-types.md): Add MIME types                                                       | —          | 🟢 ready |
| [http/T-003](./T-003-negotiation-and-cookies.md): Add content negotiation and cookies                     | —          | 🟢 ready |
| [http/T-004](./T-004-caching-ranges-and-authorization.md): Add caching, ranges, authorization and proxies | —          | 🟢 ready |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/http`](../../../project/http/README.md) that describe this module
