<div align="center">
<h1 align="center">⏳ What @sgx4u/async-toolkit Is ⏳</h1>

<h3 align="center">Retries async work with backoff, limits how much runs at once and how often, and sets a time limit.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/async-toolkit` is a set of 4 functions for async work: try it again when it fails, stop it when it takes too long, and keep it from running too often. It never changes what you give it, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Retry a request with a growing, jittered wait
- Honour the wait a server asks for
- Give one call a time limit
- Run a long list of tasks a few at a time, or so many a second

The [Functions section of the package README](../../../packages/async/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
