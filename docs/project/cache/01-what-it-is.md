<div align="center">
<h1 align="center">🗃️ What @sgx4u/cache-toolkit Is 🗃️</h1>

<h3 align="center">In-memory and storage caches with a size limit and an expiry, shared async calls and stale-while-revalidate.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/cache-toolkit` is a set of 6 functions that save an app from doing the same work twice: they keep values with a size limit and an expiry, let callers who arrive together share one request, and show an old value while a new one loads. It has no dependencies and starts no timers.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Keep the last 500 rendered pages, or at most 50 MB of them
- Cache a lookup for a minute, with one request for a hundred callers
- Renew an access token shortly before it ends
- Show exchange rates at once and refresh them behind the scenes
- Keep a draft or a setting in `localStorage` for a day

It is not a shared cache such as Redis, it does not cache HTTP responses by their headers, and it has no other eviction policy than least recently used. A cache without limits for a plain function, and running a function once, are the work of [`function`](../function/README.md). Limits on how much runs at once, and batching, are in [`async`](../async/README.md). A cache key for an object is `hashJson` of [`json`](../json/README.md).

The [Functions section of the package README](../../../packages/cache/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
