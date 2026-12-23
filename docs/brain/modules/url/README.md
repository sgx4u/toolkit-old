---
id: url
type: module
code: [packages/url/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🔗 URL 🔗</h1>

<h3 align="center">Builds, reads, matches and checks URLs, query strings, path patterns and data URLs, and finds registrable domains.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **20 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/url`](../../../project/url/README.md).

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

Callers build and take apart URLs and query strings without gluing text, compare URLs that differ only in form, and match paths such as `/users/:id`.

1. `parseQueryString` and `formatQueryString` keep strings, numbers, booleans and arrays in the `repeat`, `bracket` and `comma` array formats, skip `null` and `undefined`, and read and write nested keys when asked, with a depth and a key limit and no way to reach a prototype.
2. `joinUrl` and `buildUrl` never make a doubled or a missing slash, and `buildUrl` encodes path parameters and query values.
3. `normalizeUrl` gives the same text for URLs that mean the same thing: lower-case scheme and host, no default port, sorted query, resolved dot segments.
4. `matchPathPattern` returns the typed parameters of `/users/:id`, optional parameters and a trailing wildcard, and `formatPathPattern` fills them back in.
5. `sanitizeUrl` and `isSafeUrlScheme` refuse script schemes, also behind control characters, and allow relative references.
6. No function throws on a bad URL: a reader returns `undefined` and a check returns `false`.
7. An argument with no right answer, such as a bad pattern or a missing path parameter, throws a `RangeError`.
8. `setQueryParameters` and `removeTrackingParameters` change only the parameters named and keep the text of the rest.
9. `getPathSegments`, `isExternalUrl` and `withProtocol` read relative references. `getPathSegments` and `withProtocol` take `localhost:3000` as a host; `isExternalUrl` reads a link as a browser does, where it is a scheme.
10. `matchesUrlPattern` checks a URL against an allowlist where `*` in a host is one whole label, and a number when the other labels are numbers.
11. `formatUrlForDisplay` writes a short readable link that never cuts the host and keeps a host that mixes scripts in punycode.
12. `parseDataUrl` and `formatDataUrl` read and write `data:` URLs as bytes, and `formatMailtoUrl` writes `mailto:` links.
13. `getRegistrableDomain` gives the public suffix and one label of a URL or a host from the Public Suffix List, with its private part unless the caller leaves it out, and `undefined` when there is none.

**Out of scope:** checking a URL and a redirect target, which are `isUrl` and `isSafeRedirectUrl` of the [`validate`](../validate/README.md) package, as is `isPublicIp`; hiding secrets in a URL, which is `redactUrl` of [`redact`](../redact/README.md); cleaning the addresses in HTML, which [`html`](../html/README.md) does; finding URLs in text, which is `extractUrls` of [`string`](../string/README.md); punycode, which is [`encoding`](../encoding/README.md)'s; parsing or resolving a URL, which `URL.parse` does; telling whether a URL is absolute, which `URL.canParse` does; file names of a URL; comparing two origins; reading one parameter or a `mailto:` URL; ranking path patterns; HTTP requests and a router.
**Done when:** the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/url/package.json      name @sgx4u/url-toolkit, one export ".", depends on @sgx4u/encoding-toolkit
packages/url/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/url/src/data/         the Public Suffix List, written by packages/url/scripts/write-data.mjs from the version pinned in sources.json
packages/url/src/utils/        percent encoding, URL text and path pattern helpers two or more functions share
packages/url/src/input-sweep.test.ts     every export called with awkward values on frozen input
packages/url/src/hostile-input.test.ts   every export finishes a 100,000 character input in time
packages/url/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/url/README.md         what it is, install, usage, conventions and the list of exports
```

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- Parse with the platform's `URL` and `URLSearchParams`; never with a regular expression for the whole URL. Editing a query cuts the text at `?` and `#`, so the rest stays as written.
- The safety checks decide on the parsed URL, after removing tabs, new lines and leading control characters the way browsers do.
- A name read from outside never reaches a prototype.
- The list in `src/data/` is written only by `scripts/write-data.mjs`, keeps its MPL 2.0 notice, and no function but `getRegistrableDomain` imports it.
- Every regular expression on caller text is linear, and `src/hostile-input.test.ts` times every export on 100,000 characters.
- Every export has one ordinary argument in `src/input-sweep.test.ts`, which accepts a return or a `RangeError`.

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ url/D-001 · The package is built on the platform's `URL`</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** URLs can be parsed by hand or by the `URL` that every supported runtime has. Hand parsing disagrees with browsers in exactly the cases attackers use.

**Decision.** A function that needs to read the parts of a URL uses `URL` and `URLSearchParams`; a function that edits or writes text works on the text. A function that reads returns `undefined` for input the platform rejects, and a function that checks returns `false`. A relative reference is read against a placeholder base where it must be parsed, and written back relative.

**Options.**

- **The platform's `URL`** — chosen: the result always agrees with the browser, and the package stays small.
- **A parser of our own** — rejected: larger, and it will differ from browsers in rare cases.
- **Throw on a bad URL** — rejected: URLs from users are often bad, and callers would wrap every call.

**Consequences.**

- The registrable domain, such as `example.co.uk`, cannot be read from a URL alone. `getRegistrableDomain` reads it with the Public Suffix List ([Q-001](#open-questions)).

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should the package have `getRegistrableDomain`?** Raised 2026-12-23, answered 2026-12-23: built ([url/T-005](./T-005-registrable-domain.md)). No short rule can find the registrable domain, and the Owner's standing preference is that a large data set is no reason to leave a useful function out. The list is kept in `src/data/` and the private suffixes count unless the caller ignores them. Confirmed by the Owner on 2026-12-23: "What you would recommend will be the best decision".
- ✅ **Q-002 — May the package ship the Public Suffix List, which is under the MPL 2.0?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Yes. The MPL covers the file of the list and not the code beside it. The data file and the built file keep its notice, and the License section of the package README names it. The `license` field stays `MIT`, which is the licence of the code.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                         | Depends on | Status  |
| -------------------------------------------------------------------------------------------- | ---------- | ------- |
| [url/T-001](./T-001-create-the-package.md): Create the url package with reading and building | —          | ✅ done |
| [url/T-002](./T-002-query-strings.md): Add query strings                                     | url/T-001  | ✅ done |
| [url/T-003](./T-003-normalizing-and-patterns.md): Add normalizing and path patterns          | url/T-001  | ✅ done |
| [url/T-004](./T-004-safety-and-data-urls.md): Add scheme checks and data URLs                | url/T-001  | ✅ done |
| [url/T-005](./T-005-registrable-domain.md): Add the registrable domain                       | url/T-001  | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/url`](../../../project/url/README.md) that describe this module
