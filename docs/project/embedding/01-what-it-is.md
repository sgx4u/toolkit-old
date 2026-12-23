<div align="center">
<h1 align="center">🧭 What @sgx4u/embedding-toolkit Is 🧭</h1>

<h3 align="center">Compares, searches, shrinks and groups embedding vectors in memory, and embeds texts in batches.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

A model can turn a text into a list of numbers, an [embedding](../../glossary.md#embedding-words), so that texts with a like meaning get like lists. `@sgx4u/embedding-toolkit` is a set of 19 functions for working with those lists inside your app. It never calls a model itself: you pass the call as a function.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Find the documents closest to a question
- Keep an index in memory, and save it as JSON
- Join a search by meaning with a search by words
- Drop near copies, or group feedback and tickets by theme
- Store vectors in a quarter, or a thirty-second, of the space
- Embed thousands of texts in batches, and read the ones embedded before from a cache

A search compares every vector, so the answer is exact. Past a few hundred thousand vectors, use a vector database.

<br />

<h2 id="what-it-leaves-out">🚧 What it leaves out</h2>

- Calling an embedding provider, approximate indexes and vector databases.
- The cosine similarity of two vectors, BM25 and rank fusion, which are in [`@sgx4u/search-toolkit`](../search/README.md).
- Splitting text into chunks and picking diverse results, which are in [`@sgx4u/chunk-toolkit`](../chunk/README.md).
- What one line does: the length of a vector (`Math.hypot`), adding or scaling vectors, cosine distance, Manhattan distance, a matrix of similarities, and checking that a value is a vector.
- Ranking a whole list, which is `findNearestVectors` without `count`, and finding outliers.

The [Functions section of the package README](../../../packages/embedding/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
