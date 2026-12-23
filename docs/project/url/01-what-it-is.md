<div align="center">
<h1 align="center">🔗 What @sgx4u/url-toolkit Is 🔗</h1>

<h3 align="center">Builds, reads, matches and checks URLs, query strings, path patterns and data URLs.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/url-toolkit` is a set of 19 functions for the URL work that apps otherwise do by gluing and splitting text. It works with full URLs and with relative ones such as `/search?q=1`, it does not throw on a bad URL, and it says clearly when an argument is wrong.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Join a base and a path, or build a whole URL with encoded parameters
- Read and write query strings, lists and nested filters included
- Change one parameter and leave the others as they were
- Remove `utm_source`, `gclid` and the other tracking parameters
- Match `/users/:id` and fill it back in
- Allow image hosts, webhook targets or CORS origins by pattern
- Compare URLs that differ only in form, and show a link short and readable
- Keep `javascript:` links out of a page
- Read and write `data:` URLs, and write `mailto:` links

It does not send requests and it is not a router. It does not find the registrable domain, such as `example.co.uk`.

The [Functions section of the package README](../../../packages/url/README.md#functions) lists every function.

<br />

<h2 id="what-it-leaves-out">✂️ What it leaves out</h2>

- `URL.canParse` tells whether a URL is absolute, and `searchParams.get` reads one parameter.
- Checking a URL or a redirect target is `@sgx4u/validate-toolkit`, hiding secrets in one is `@sgx4u/redact-toolkit`, and finding URLs in text is `@sgx4u/string-toolkit`.
- There are no functions for file names of a URL, for reading a `mailto:` URL or for ranking path patterns.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
