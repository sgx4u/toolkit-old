---
id: url
type: module
code: [packages/url/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🔗 URL 🔗</h1>

<h3 align="center">Builds, compares and matches URLs and query strings.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/url` does not exist. This page is the plan for `@sgx4u/url-toolkit`: what it must do, its 32 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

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

Callers build and take apart URLs and query strings without gluing text, compare URLs that differ only in form, and match paths such as `/users/:id`.

1. `parseQueryString` and `formatQueryString` keep strings, numbers, booleans and arrays in the `repeat`, `bracket` and `comma` array formats, and skip `null` and `undefined`.
2. `joinUrl` and `buildUrl` never make a doubled or a missing slash, and encode path parameters and query values.
3. `normalizeUrl` gives the same text for URLs that mean the same thing: lower-case scheme and host, no default port, sorted query, resolved dot segments.
4. `matchPathPattern` returns the typed parameters of `/users/:id`, optional segments and a trailing wildcard, and `formatPathPattern` fills them back in.
5. `sanitizeUrl` and `isSafeUrlScheme` refuse script schemes, also behind control characters.
6. No function throws on a bad URL: a reader returns `undefined` and a check returns `false`.

**Out of scope:** checking a URL and a redirect target, which are `isUrl` and `isSafeRedirectUrl` of the [`validate`](../validate/README.md) package; finding URLs in text, which is `extractUrls` of [`string`](../string/README.md); punycode, which is [`encoding`](../encoding/README.md)'s; parsing or resolving a URL, which `URL.parse` does; the registrable domain, which needs the public suffix list; HTTP requests and a router.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

32 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="reading">🔹 Reading</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export             | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `getPathSegments`  | Lists the decoded segments of the path.                        |
| `getFileName`      | Returns the last path segment.                                 |
| `getFileExtension` | Returns the extension of the last path segment, in lower case. |
| `isAbsoluteUrl`    | True for a URL with a scheme.                                  |
| `isRelativeUrl`    | True for a path, query or fragment reference.                  |
| `isSameOrigin`     | True when two URLs share scheme, host and port.                |
| `isExternalUrl`    | True when a URL leaves the given origin.                       |

<h3 id="building">🔹 Building</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                 | What it does                                                            |
| ---------------------- | ----------------------------------------------------------------------- |
| `joinUrl`              | Joins a base and path segments with exactly one slash between them.     |
| `buildUrl`             | Builds a URL from `base`, `path`, `pathParameters`, `query` and `hash`. |
| `withTrailingSlash`    | Adds a trailing slash to the path.                                      |
| `withoutTrailingSlash` | Removes the trailing slash from the path.                               |
| `withProtocol`         | Adds a scheme when there is none.                                       |
| `withoutProtocol`      | Removes the scheme and the slashes after it.                            |

<h3 id="query-strings">🔹 Query strings</h3>

Built by [T-002](./T-002-query-strings.md).

| Export                     | What it does                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| `parseQueryString`         | Parses a query string into an object, with array formats and optional number and boolean parsing. |
| `formatQueryString`        | Writes an object as a query string, with array formats and optional sorting.                      |
| `getQueryParameter`        | Reads one parameter of a URL, as a string or a list.                                              |
| `setQueryParameters`       | Returns the URL with parameters added or replaced.                                                |
| `removeQueryParameters`    | Returns the URL without the named parameters.                                                     |
| `pickQueryParameters`      | Returns the URL with only the named parameters.                                                   |
| `removeTrackingParameters` | Removes `utm_*`, `gclid`, `fbclid` and the other known tracking parameters.                       |

<h3 id="normalizing-and-patterns">🔹 Normalizing and patterns</h3>

Built by [T-003](./T-003-normalizing-and-patterns.md).

| Export              | What it does                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `normalizeUrl`      | Returns the canonical form of a URL, with options for the fragment, `www` and the trailing slash. |
| `areUrlsEqual`      | True when two URLs have the same canonical form.                                                  |
| `parsePathPattern`  | Parses a pattern such as `/users/:id/*` into tokens.                                              |
| `matchPathPattern`  | Returns the parameters when a path matches a pattern, or `undefined`.                             |
| `formatPathPattern` | Fills a pattern with parameters and encodes them.                                                 |
| `rankPathPatterns`  | Sorts patterns from the most specific to the least.                                               |

<h3 id="safety-and-data-urls">🔹 Safety and data URLs</h3>

Built by [T-004](./T-004-safety-and-data-urls.md).

| Export            | What it does                                                                           |
| ----------------- | -------------------------------------------------------------------------------------- |
| `isSafeUrlScheme` | True when the scheme is on an allowlist (`http`, `https`, `mailto`, `tel` by default). |
| `sanitizeUrl`     | Returns the URL when its scheme is allowed and `about:blank` otherwise.                |
| `parseDataUrl`    | Returns the media type, the parameters and the bytes of a `data:` URL.                 |
| `formatDataUrl`   | Writes a `data:` URL from a media type and text or bytes.                              |
| `parseMailtoUrl`  | Returns the addresses, subject and body of a `mailto:` URL.                            |
| `formatMailtoUrl` | Writes a `mailto:` URL.                                                                |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/url/    not created yet; url/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/url-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Parse with the platform's `URL` and `URLSearchParams`; never with a regular expression for the whole URL.
- The safety checks decide on the parsed URL, after removing tabs, new lines and leading control characters the way browsers do.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ url/D-001 · The package is built on the platform's `URL`</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** URLs can be parsed by hand or by the `URL` that every supported runtime has. Hand parsing disagrees with browsers in exactly the cases attackers use.

**Decision.** Every function parses with `URL` and `URLSearchParams`. A function that reads returns `undefined` for input the platform rejects, and a function that checks returns `false`.

**Options.**

- **The platform's `URL`** — preferred: the result always agrees with the browser, and the package stays small.
- **A parser of our own** — larger, and it will differ from browsers in rare cases.
- **Throw on a bad URL** — URLs from users are often bad, and callers would wrap every call.

**Consequences.**

- The registrable domain, such as `example.co.uk`, is out of scope, because it needs the public suffix list as data.

<br />

<h2 id="open-questions">❓ Open questions</h2>

None.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                         | Depends on | Status   |
| -------------------------------------------------------------------------------------------- | ---------- | -------- |
| [url/T-001](./T-001-create-the-package.md): Create the url package with reading and building | —          | 🟢 ready |
| [url/T-002](./T-002-query-strings.md): Add query strings                                     | url/T-001  | ⬜ todo  |
| [url/T-003](./T-003-normalizing-and-patterns.md): Add normalizing and path patterns          | url/T-001  | ⬜ todo  |
| [url/T-004](./T-004-safety-and-data-urls.md): Add scheme checks and data URLs                | url/T-001  | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; url/T-001 writes `docs/project/url/`
