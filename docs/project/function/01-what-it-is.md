<div align="center">
<h1 align="center">🎛️ What @sgx4u/function-toolkit Is 🎛️</h1>

<h3 align="center">Runs a function once, keeps its results, delays or limits its runs, and passes a value through functions.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/function-toolkit` is a set of 11 functions that take your function and decide when it runs, what it remembers and what its result goes into. It keeps your types, and it has no dependencies.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Set something up the first time it is needed, and only then
- Keep the results of a slow calculation
- Save while someone types, one time when they stop
- Keep up with a scroll or a drag without running on every event
- Check a name on the server while it is typed, and give every caller the answer
- Save each row of a table on its own timer
- Send log lines or analytics events in groups
- Write a chain of steps in the order they happen

It has no caches with a size limit or an expiry, and no `curry`, `compose` or `partialRight`: an arrow function says each of those. Waiting, retries, queues and limits on how much work runs at once are in [`@sgx4u/async-toolkit`](../async/README.md).

The [Functions section of the package README](../../../packages/function/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
