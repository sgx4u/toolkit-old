<div align="center">
<h1 align="center">🌐 What @sgx4u/http-toolkit Is 🌐</h1>

<h3 align="center">Reads and writes HTTP headers, cookies, statuses, media types, errors and CORS.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/http-toolkit` is a set of 37 functions, an error class and a table of status codes for the data around an HTTP request. It reads and writes header values and gives plain values back. It sends nothing, so it works with any client and any server. It never changes what you give it and never throws.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Throw an error with a status, and answer with problem details
- Find the type of a file, and pick what a client accepts
- Read and write cookies, `Cache-Control`, `Link` and download names
- Answer 304 and serve parts of a file
- Write CORS headers and a Content Security Policy
- Find how long a server asks you to wait, and whether to try again
- Find the client's address behind your proxies, and name their browser

The [Functions section of the package README](../../../packages/http/README.md#functions) lists every function.

<br />

<h2 id="what-it-leaves-out">🚫 What it leaves out</h2>

It does not send or retry requests, which is [`@sgx4u/async-toolkit`](../async/README.md)'s work. It does not keep sessions or sign cookies. Its table of media types holds the common ones, not the whole registry.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
