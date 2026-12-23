<div align="center">
<h1 align="center">⚙️ How @sgx4u/url-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Full and relative URLs](#relative)
- [Query strings](#query)
- [Patterns](#patterns)
- [Sites](#sites)
- [Safety](#safety)
- [What you can import](#import)

<br />

<h2 id="relative">🧭 Full and relative URLs</h2>

An app holds paths far more often than full URLs, so both work, and a relative one stays relative. A host with a port is read as a host, except by the safety checks and `isExternalUrl`, which read a link as a browser does.

```ts
import { normalizeUrl, withProtocol } from "@sgx4u/url-toolkit";

normalizeUrl("/docs/../search?z=1&a=2#");
// "/search?a=2&z=1"

withProtocol({ url: "localhost:3000", protocol: "http" });
// "http://localhost:3000"
```

<br />

<h2 id="query">🔎 Query strings</h2>

A repeated name is a list. The `bracket` and `comma` formats and nested objects are options on each call. A query comes from outside, so a parsed result can never reach a prototype, and a query with more than 1,000 pairs or more than 5 keys deep gives `undefined` unless you raise the limit.

```ts
import { formatQueryString, parseQueryString } from "@sgx4u/url-toolkit";

parseQueryString("?q=a+b&tag=x&tag=y");
// { q: "a b", tag: ["x", "y"] }

formatQueryString({ query: { id: [1, 2] }, arrayFormat: "comma" });
// "id=1,2"
```

A signed URL breaks when its text is rewritten, so editing a query changes only the parameter you name.

<br />

<h2 id="patterns">🧩 Patterns</h2>

A path pattern has `:name`, `:name?` and a last `*`. A URL pattern also names the scheme and the host, where `*` is one whole label, so a look-alike domain cannot pass. In an address such as `10.*.*.*`, it stands for a number only.

```ts
import { formatPathPattern, matchesUrlPattern } from "@sgx4u/url-toolkit";

formatPathPattern({ pattern: "/users/:id/:tab?", parameters: { id: "a b" } });
// "/users/a%20b"

matchesUrlPattern({
    url: "https://cdn.example.com/files/a.png",
    patterns: ["https://*.example.com/files/**"],
});
// true
```

<br />

<h2 id="sites">🌍 Sites</h2>

The registrable domain is the part of a host that somebody registers: a public suffix such as `co.uk` and one label before it. No short rule finds it, so `getRegistrableDomain` reads a copy of the [Public Suffix List](https://publicsuffix.org) kept in the package.

```ts
import { getRegistrableDomain } from "@sgx4u/url-toolkit";

getRegistrableDomain("https://shop.example.co.uk/a");
// "example.co.uk"

getRegistrableDomain("alice.github.io");
// "alice.github.io"
```

The list has a private part, where a company says that each name under its domain belongs to someone else. It counts, as in browsers, so two users of `github.io` are two sites. `ignorePrivateSuffixes` gives the domain registered with the registry instead, for a report by company.

A check that two hosts belong to one site compares two results, and both must be there: an IP address, `localhost` and a suffix by itself give `undefined`. A browser also compares the scheme. The result is also the widest domain a cookie may name.

The copy of the list is as old as the installed version.

<br />

<h2 id="safety">🛡️ Safety</h2>

`sanitizeUrl` reads a URL as a browser does, so tabs, line breaks, control characters and upper case do not hide `javascript:`. It checks the scheme only. A link such as `//evil.com` passes it and still leaves your site: use `isExternalUrl` or `matchesUrlPattern` to limit the host.

```ts
import { isExternalUrl, sanitizeUrl } from "@sgx4u/url-toolkit";

sanitizeUrl("java\nscript:alert(1)");
// "about:blank"

isExternalUrl({ url: "/\\evil.com", origin: "https://example.com" });
// true
```

`formatUrlForDisplay` never cuts the host and drops a user name that would hide it. A label of an international host is shown in its own letters when it keeps to one of these: Western and Central European Latin, Chinese with Japanese kana, Chinese with Korean Hangul, Arabic, Hebrew, Thai or Devanagari, and Cyrillic or Greek under their own domains. Any other label stays in punycode, such as one in Bengali or Tamil or one that mixes scripts. Accented Latin letters can still look like plain ones.

<br />

<h2 id="import">📦 What you can import</h2>

One entry point, `@sgx4u/url-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
