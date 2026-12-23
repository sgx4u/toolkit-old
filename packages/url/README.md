<div align="center">
<h1 align="center">⚙️ @sgx4u/url-toolkit ⚙️</h1>

<h3 align="center">Builds, reads, matches and checks URLs, query strings, path patterns and data URLs, and finds registrable domains.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/url-toolkit` is 20 functions for the URL work apps repeat: joining a base and a path, reading and changing a query string, matching `/users/:id`, comparing URLs, grouping them by site, keeping `javascript:` out of a link and writing a `data:` URL. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It builds on the platform's `URL`, and its one dependency is [`@sgx4u/encoding-toolkit`](https://github.com/sgx4u/toolkit/blob/develop/packages/encoding/README.md), for Base64 and punycode.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/url-toolkit       # pnpm
npm install @sgx4u/url-toolkit    # npm
yarn add @sgx4u/url-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    buildUrl,
    getRegistrableDomain,
    matchPathPattern,
    matchesUrlPattern,
    normalizeUrl,
    parseQueryString,
    sanitizeUrl,
    setQueryParameters,
} from "@sgx4u/url-toolkit";

buildUrl({
    base: "https://api.example.com/v1/",
    path: "/users/:id",
    pathParameters: { id: "a/b" },
    query: { page: 2 },
});
// "https://api.example.com/v1/users/a%2Fb?page=2"

setQueryParameters({ url: "/search?q=a%20b&page=1", parameters: { page: 2 } });
// "/search?q=a%20b&page=2"

parseQueryString({ text: "filter[status]=open", nested: "bracket" });
// { filter: { status: "open" } }

matchPathPattern({ pattern: "/users/:id", path: "/users/42?tab=1" });
// { id: "42" }

normalizeUrl("HTTPS://Example.com:443/a/./b/../c?b=2&a=1");
// "https://example.com/a/c?a=1&b=2"

sanitizeUrl("JavaScript:alert(1)");
// "about:blank"

getRegistrableDomain("https://shop.example.co.uk/a");
// "example.co.uk"

matchesUrlPattern({
    url: "https://evil-example.com/",
    patterns: ["https://*.example.com"],
});
// false
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Relative references work.** `/search?q=1`, `#top` and `//host/path` are read, and written back relative. Only `matchesUrlPattern` and `parseDataUrl` need a full URL, and `getRegistrableDomain` needs a host, so a relative path gives `undefined`.
- **A host with a port is a host.** `localhost:3000` is not read as the scheme `localhost`, except by the safety checks and `isExternalUrl`, which follow what a browser does with it in a link.
- **A bad URL does not throw.** A reader gives `undefined`, a check gives `false` and `sanitizeUrl` gives `about:blank`. A function that edits or joins text returns text.
- **A wrong argument is a clear error.** A bad pattern, a missing path parameter, a limit of 0 or an `origin` that is not a URL throws a `RangeError`.
- **Editing keeps the rest.** `setQueryParameters` and `removeTrackingParameters` leave the text of every other parameter alone, so `%20` does not turn into `+`.
- **The public suffix list is a copy.** `getRegistrableDomain` is as current as the version you installed. Its data is about 35 kB compressed, and only its imports carry it.
- **Inputs are never changed.**

<br />

<h2 id="sources">📚 Data and sources</h2>

`getRegistrableDomain` reads a copy of the [Public Suffix List](https://publicsuffix.org), kept by Mozilla and its contributors under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/), in the version of 22 December 2026. The comments are removed, names are written in punycode and the rules are grouped; the file, [`public-suffixes.data.ts`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/data/public-suffixes.data.ts), holds its notice. The rest of the package is MIT.

A suffix added to the list after that date is not known, so two sites under it count as one until the package is updated.

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/FUNCTIONS.md) lists all 20 in one table; `pnpm functions` writes it and these lines.

<h3 id="building">Building</h3>

Put a URL together without gluing text.

- [`joinUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/join-url/join-url.ts) — Joins a base and path parts with exactly one slash between them.
- [`buildUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/build-url/build-url.ts) — Builds a URL from a base, a path, a query and a fragment.
- [`withProtocol`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/with-protocol/with-protocol.ts) — Adds a scheme to a host or URL that has none.

<h3 id="reading">Reading</h3>

Take a URL apart and ask where it leads.

- [`getPathSegments`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/get-path-segments/get-path-segments.ts) — Lists the decoded segments of the path of a URL.
- [`isExternalUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/is-external-url/is-external-url.ts) — Reports whether a link leaves your own site.
- [`getRegistrableDomain`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/get-registrable-domain/get-registrable-domain.ts) — Gives the registrable domain of a URL or a host, such as `example.co.uk`.

<h3 id="query-strings">Query strings</h3>

Read, write and change the part after `?`.

- [`parseQueryString`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/parse-query-string/parse-query-string.ts) — Parses a query string into an object.
- [`formatQueryString`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/format-query-string/format-query-string.ts) — Writes an object as a query string, without the leading `?`.
- [`setQueryParameters`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/set-query-parameters/set-query-parameters.ts) — Adds, replaces or removes query parameters of a URL.
- [`removeTrackingParameters`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/remove-tracking-parameters/remove-tracking-parameters.ts) — Removes tracking parameters such as `utm_source`, `gclid` and `fbclid`.

<h3 id="patterns">Patterns</h3>

Match paths and URLs, and fill paths in.

- [`matchPathPattern`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/match-path-pattern/match-path-pattern.ts) — Matches a path against a pattern such as `/users/:id` and gives its parameters.
- [`formatPathPattern`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/format-path-pattern/format-path-pattern.ts) — Fills a path pattern such as `/users/:id` with encoded parameters.
- [`matchesUrlPattern`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/matches-url-pattern/matches-url-pattern.ts) — Reports whether a URL fits one of the patterns of an allowlist.

<h3 id="comparing">Comparing and showing</h3>

One form for code, and one for people.

- [`normalizeUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/normalize-url/normalize-url.ts) — Writes a URL in one canonical form, so URLs that mean the same compare equal.
- [`formatUrlForDisplay`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/format-url-for-display/format-url-for-display.ts) — Writes a URL short and readable, such as `example.com/docs`.

<h3 id="safety">Safety</h3>

Keep script links out of a page.

- [`isSafeUrlScheme`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/is-safe-url-scheme/is-safe-url-scheme.ts) — Reports whether the scheme of a URL is safe to put in a link.
- [`sanitizeUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/sanitize-url/sanitize-url.ts) — Gives a URL that is safe to put in a link, or `about:blank`.

<h3 id="data-and-mail">Data and mail URLs</h3>

Read and write `data:` URLs, and write `mailto:` links.

- [`parseDataUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/parse-data-url/parse-data-url.ts) — Reads the type and the bytes of a `data:` URL.
- [`formatDataUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/format-data-url/format-data-url.ts) — Writes a `data:` URL from text or bytes.
- [`formatMailtoUrl`](https://github.com/sgx4u/toolkit/blob/release/url-toolkit/v1/packages/url/src/format-mailto-url/format-mailto-url.ts) — Writes a `mailto:` URL that opens a ready message.

<h3 id="elsewhere">In other packages</h3>

- `isUrl`, `isSafeRedirectUrl` and `isPublicIp` of `@sgx4u/validate-toolkit` check a URL, a redirect target and an IP host.
- `redactUrl` of `@sgx4u/redact-toolkit` hides the secrets in a URL.
- `sanitizeHtml` of `@sgx4u/html-toolkit` applies a scheme rule to every address in HTML.
- `extractUrls` of `@sgx4u/string-toolkit` finds URLs in text.

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node. Node code may use Node built-ins.

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](https://github.com/sgx4u/toolkit/blob/develop/CONTRIBUTING.md).

Owner: `@sgx4u`

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/toolkit/blob/develop/LICENSE) © 2026 Subhajit Ghosh

The MIT licence covers the code. The Public Suffix List in `src/data/public-suffixes.data.ts`, which `getRegistrableDomain` reads, stays under the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/).
