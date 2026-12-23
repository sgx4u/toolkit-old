---
id: embedding
type: module
code: [packages/embedding/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🧭 Embedding 🧭</h1>

<h3 align="center">Compares, searches, shrinks and groups embedding vectors in memory, and embeds texts in batches.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
</p>
</div>

<br />

> [!NOTE]
> **19 functions, version 1.0.0, not published.** The package's own README lists every function, and its `FUNCTIONS.md` lists them with their summaries; this page says what the package is for, where its code is and what an agent must know before editing it. The reader's version is the manual in [`project/embedding`](../../../project/embedding/README.md).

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

Callers compare [embedding vectors](../../../glossary.md#embedding-words), find the nearest ones, merge search results, shrink vectors for storage, and embed texts in batches, all in memory.

1. The distance functions accept number arrays and typed arrays, throw a `RangeError` for different lengths, and never return `NaN` for a zero vector. They are `getDotProduct` and `getEuclideanDistance`, with `normalizeVector` and `getMeanVector` beside them.
2. `findNearestVectors` returns the `count` best matches in order, with `minimumScore` and a `filter`, by cosine similarity, dot product or distance, and gives the same result as a full sort.
3. `createVectorIndex` adds, removes and searches items by id, normalizes a vector once on insert, and comes back the same through `toJson` and `fromJson`.
4. `combineScores` merges the scores of several searches by weight, and `deduplicateBySimilarity` drops items that are nearly the same as an earlier one.
5. `quantizeVector` and `dequantizeVector` keep each value within half a step of the scale, `toBinaryVector` and `getHammingSimilarity` keep one bit for each number, `truncateDimensions` shortens and normalizes again, and `encodeVector` and `decodeVector` write and read Base64 of 32-bit floats.
6. `clusterVectors` gives the same clusters for the same seed, and `groupBySimilarity` groups alike items without a number of groups, leaving the ones that fit none.
7. `embedInBatches` groups texts under the item and token limits, calls the caller's `embed` function with a concurrency limit, and returns vectors in the input order. `createEmbeddingCache` sends `embed` only the texts its store does not hold, keyed by model, dimensions and text.
8. One entry point, `@sgx4u/embedding-toolkit`, with tree-shakeable named exports that take their options on each call.

**Out of scope:** calling an embedding provider, approximate indexes, vector databases; cosine similarity of two vectors, rank fusion and BM25, which are the [`search`](../search/README.md) package's; splitting text and picking diverse results, which are the [`chunk`](../chunk/README.md) package's.

What one line of code does, so the package leaves it out: the length of a vector (`Math.hypot`), adding, subtracting and scaling vectors (one `map`), cosine distance (1 minus the similarity), Manhattan distance, a matrix of all similarities, checking that values are vectors of one length, and ranking a whole list (`findNearestVectors` without `count`). Finding outliers depends on a chosen number of clusters and is left to the caller. A cache of answers by meaning is `createVectorIndex` with `minimumScore`, and classifying by examples is `findNearestVectors` over labelled items.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/embedding/package.json      name @sgx4u/embedding-toolkit, one export ".", scripts
packages/embedding/src/              one folder per function: <name>.ts, <name>.test.ts, and <name>.type.ts when it has a public type
packages/embedding/src/utils/        vector math, the list of the best matches and the checks the functions share
packages/embedding/src/types/        the vector, scored item and embed types
packages/embedding/src/input-sweep.test.ts   the input sweep: every export called with awkward numbers on frozen input
packages/embedding/src/hostile-input.test.ts   the text readers refuse long hostile text in time
packages/embedding/FUNCTIONS.md      one row per export: the name linked to its source and the JSDoc summary
packages/embedding/README.md         what it is, install, usage, conventions and the list of exports
```

The runtime dependencies are [`async`](../async/README.md) for retries, [`chunk`](../chunk/README.md) for batches by tokens, [`encoding`](../encoding/README.md) for Base64 and [`random`](../random/README.md) for the seeded source.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- The package never calls a provider or the network. The caller passes an `embed` function.
- Every function accepts `number[]` and `Float32Array`, and the hot loops allocate nothing per item.
- Vectors of different lengths are a `RangeError` in every function.
- A zero vector has no direction: its cosine similarity with anything is `0`, and normalizing it gives zeros. No function gives `NaN` for it.
- A cosine similarity within `1e-7` of 1 is exactly 1, because rounding, also to 32-bit floats, leaves equal vectors just below it. `toSimilarity` in `utils/vector.util.ts` applies this to every score and comparison with a minimum.
- A search, a grouping, `quantizeVector` and `toBinaryVector` throw a `RangeError` for a `NaN` or `Infinity` component, which would spoil their result. Plain vector math gives what arithmetic gives.
- Cosine similarity of two vectors is `getCosineSimilarity` of [`search`](../search/README.md), and the package exports no other. The loops that compare many vectors compute it in `utils/vector.util.ts`. Batching by tokens comes from [`chunk`](../chunk/README.md), and the seeded source for clustering from [`random`](../random/README.md).

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ embedding/D-001 · The package does exact vector math in memory, with no provider call</h3>

<img src="https://img.shields.io/badge/STATUS_-_ACCEPTED-16a34a?style=for-the-badge&labelColor=353535" alt="Status: accepted" /> decided 2026-12-23, accepted by the Owner: "What you would recommend will be the best decision"

**Context.** An app with up to a few hundred thousand vectors can search them exactly in memory. Beyond that it needs a vector database. Embedding providers each have an SDK and change often.

**Decision.** The package does exact search and vector math in memory, and takes the embedding call as a function from the caller. It has no approximate index and no provider client.

**Options.**

- **Exact search, `embed` from the caller** — chosen: small, always the same answer, and it covers the common case.
- **An approximate index** — rejected: a large data structure that a vector database does better.
- **Built-in provider clients** — rejected: they go stale and bring SDK dependencies.

**Consequences.**

- The README states the size at which exact search stops being practical and points to a vector database.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- ✅ **Q-001 — Should `createEmbeddingCache` build on the [`cache`](../cache/README.md) package?** Raised 2026-12-23. Answered by the Owner on 2026-12-23: "What you would recommend will be the best decision". Applied: no. It takes a store from the caller, any object with `get` and `set`, and has a bounded store in memory of its own, so it depends on no other cache.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on      | Status  |
| ----------------------------------------------------------------------------------------------- | --------------- | ------- |
| [embedding/T-001](./T-001-create-the-package.md): Create the embedding package with vector math | —               | ✅ done |
| [embedding/T-002](./T-002-vector-search.md): Add nearest-vector search and an index             | embedding/T-001 | ✅ done |
| [embedding/T-003](./T-003-storage-and-clustering.md): Add vector storage and clustering         | embedding/T-001 | ✅ done |
| [embedding/T-004](./T-004-batching.md): Add batched embedding                                   | embedding/T-001 | ✅ done |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: the chapters of [`project/embedding`](../../../project/embedding/README.md) that describe this module
