---
id: embedding
type: module
code: [packages/embedding/]
updated: 2026-12-23
---

<div align="center">
<h1 align="center">🧭 Embedding 🧭</h1>

<h3 align="center">Compares, searches, shrinks and groups embedding vectors in memory.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/MODULE-2563eb?style=for-the-badge&labelColor=353535" alt="Module" />
    <img src="https://img.shields.io/badge/PLANNED-6b7280?style=for-the-badge&labelColor=353535" alt="Planned" />
</p>
</div>

<br />

> [!NOTE]
> **Planned, not built.** `packages/embedding` does not exist. This page is the plan for `@sgx4u/embedding-toolkit`: what it must do, its 29 planned exports, its rules and the tasks that build it. A name or a signature may change while a task builds it; the Goal may not, without the Owner.

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Goal](#goal)
- [Planned exports](#planned-exports)
- [Code](#code)
- [Rules](#rules)
- [Decisions](#decisions)
- [Open questions](#open-questions)
- [Tasks](#tasks)
- [Zoom](#zoom)

<br />

<h2 id="goal">🎯 Goal</h2>

Callers compare embedding vectors, find the nearest ones, merge search results, shrink vectors for storage, and embed texts in batches, all in memory.

1. The distance functions accept number arrays and typed arrays, throw a `RangeError` for different lengths, and never return `NaN` for a zero vector.
2. `findNearestVectors` returns the `count` best matches in order, with `minimumScore` and a `filter`, and gives the same result as a full sort.
3. `createVectorIndex` adds, removes and searches items by id, normalizes a vector once on insert, and comes back the same through `toJson` and `fromJson`.
4. `quantizeVector` and `dequantizeVector` keep each value within the stated error, and `truncateDimensions` shortens and normalizes again.
5. `embedInBatches` groups texts under the item and token limits, calls the caller's `embed` function with a concurrency limit, and returns vectors in the input order.
6. `clusterVectors` gives the same clusters for the same seed.

**Out of scope:** calling an embedding provider, approximate indexes, vector databases; cosine similarity, rank fusion and BM25, which are the [`search`](../search/README.md) package's; splitting text, batching by tokens and picking diverse results, which are the [`chunk`](../chunk/README.md) package's.
**Done when:** every task below is `done`, the package passes `pnpm check` and its docs match the code.

<br />

<h2 id="planned-exports">🧰 Planned exports</h2>

29 exports. A function that takes one value takes it directly; one that takes several takes one flat object. The task that builds an export decides its exact signature.

- An export that only copies a built-in, or that another package has by then, is left out ([array/D-002](../array/README.md#d-002), [product D-003](../../product.md#d-003)).
- An export covers the general use case, and an argument that would give a wrong result is a clear error ([product D-004](../../product.md#d-004) and [D-005](../../product.md#d-005)).

<h3 id="vector-math-and-similarity">🔹 Vector math and similarity</h3>

Built by [T-001](./T-001-create-the-package.md).

| Export                 | What it does                                                       |
| ---------------------- | ------------------------------------------------------------------ |
| `getDotProduct`        | Returns the dot product of two vectors.                            |
| `getMagnitude`         | Returns the length of a vector.                                    |
| `normalizeVector`      | Returns the vector scaled to length 1.                             |
| `addVectors`           | Adds vectors item by item.                                         |
| `subtractVectors`      | Subtracts one vector from another.                                 |
| `scaleVector`          | Multiplies a vector by a number.                                   |
| `getMeanVector`        | Returns the average of vectors, with optional weights.             |
| `getCosineDistance`    | Returns 1 minus the cosine similarity.                             |
| `getEuclideanDistance` | Returns the straight-line distance.                                |
| `getManhattanDistance` | Returns the sum of absolute differences.                           |
| `getSimilarityMatrix`  | Returns the similarity of every pair in a list.                    |
| `isVector`             | Type guard for a non-empty array or typed array of finite numbers. |
| `haveSameDimensions`   | True when all vectors have one length.                             |

<h3 id="search-and-reranking">🔹 Search and re-ranking</h3>

Built by [T-002](./T-002-vector-search.md).

| Export                    | What it does                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| `findNearestVectors`      | Returns the best matches for a query vector; options `count`, `metric`, `minimumScore`, `filter`. |
| `rankBySimilarity`        | Sorts items by similarity to a query vector.                                                      |
| `createVectorIndex`       | An in-memory index with `add`, `remove`, `search`, `size`, `toJson` and `fromJson`.               |
| `combineScores`           | Merges normalized scores from two searches by weight, for hybrid search.                          |
| `deduplicateBySimilarity` | Drops items that are nearly the same as an earlier one.                                           |

<h3 id="storage-and-clustering">🔹 Storage and clustering</h3>

Built by [T-003](./T-003-storage-and-clustering.md).

| Export                 | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `quantizeVector`       | Stores a vector as 8-bit integers with its scale. |
| `dequantizeVector`     | Restores the float vector.                        |
| `toBinaryVector`       | Stores a vector as one bit per dimension.         |
| `getHammingSimilarity` | Compares two binary vectors.                      |
| `truncateDimensions`   | Keeps the first dimensions and re-normalizes.     |
| `encodeVector`         | Writes a vector as Base64 of 32-bit floats.       |
| `decodeVector`         | Reads it back.                                    |
| `clusterVectors`       | Groups vectors by k-means from a seed.            |
| `findOutlierVectors`   | Lists the vectors far from every cluster centre.  |

<h3 id="batching">🔹 Batching</h3>

Built by [T-004](./T-004-batching.md).

| Export                 | What it does                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `embedInBatches`       | Calls the caller's `embed` function per batch, with a concurrency limit, and returns vectors in the input order. |
| `createEmbeddingCache` | Wraps an `embed` function so a text seen before is not embedded again.                                           |

<br />

<h2 id="code">🧩 Code</h2>

```text
packages/embedding/    not created yet; embedding/T-001 creates it with `pnpm exec turbo gen package`
```

One entry point, `@sgx4u/embedding-toolkit`, with tree-shakeable named exports that take their options on each call. A large data set is a file of its own in `src/data/`, imported only by the functions that need it.

<br />

<h2 id="rules">📏 Rules</h2>

- Follow the toolkit's package rules in [AGENTS.md](../../../../AGENTS.md#project-rules) and the `sgx4u-package-development` skill.
- Names and types follow [verification/D-001](../verification/README.md#d-001) and [D-002](../verification/README.md#d-002): abbreviations are ordinary words, public shapes are `type`.
- The package is not published. Until its first release a change carries no changeset. Do not bump the version, publish, tag or edit `release.yml`.
- The package never calls a provider or the network. The caller passes an `embed` function.
- Every function accepts `number[]` and `Float32Array`, and the hot loops allocate nothing per item.
- Cosine similarity comes from [`search`](../search/README.md), batching by tokens from [`chunk`](../chunk/README.md), and the seeded source for clustering from [`random`](../random/README.md).

<br />

<h2 id="decisions">⚖️ Decisions</h2>

The repo-wide decisions that govern this package live in [product](../../product.md#decisions) and in [verification](../verification/README.md#decisions).

<h3 id="d-001">⚖️ embedding/D-001 · The package does exact vector math in memory, with no provider call</h3>

<img src="https://img.shields.io/badge/STATUS_-_PROPOSED-6b7280?style=for-the-badge&labelColor=353535" alt="Status: proposed" /> proposed 2026-12-23, waiting for the Owner

**Context.** An app with up to a few hundred thousand vectors can search them exactly in memory. Beyond that it needs a vector database. Embedding providers each have an SDK and change often.

**Decision.** The package does exact search and vector math in memory, and takes the embedding call as a function from the caller. It has no approximate index and no provider client.

**Options.**

- **Exact search, `embed` from the caller** — preferred: small, always the same answer, and it covers the common case.
- **An approximate index** — a large data structure that a vector database does better.
- **Built-in provider clients** — they go stale and bring SDK dependencies.

**Consequences.**

- The README states the size at which exact search stops being practical and points to a vector database.

<br />

<h2 id="open-questions">❓ Open questions</h2>

- 🟠 **Q-001 — Should `createEmbeddingCache` build on the planned [`cache`](../cache/README.md) package?** Raised 2026-12-23. Default applied: yes, once that package exists; until then it uses a plain `Map`.

<br />

<h2 id="tasks">✅ Tasks</h2>

<!-- BEGIN GENERATED tasks: do not edit by hand, run `pnpm tasks` -->

> 🤖 Generated from the task files by `pnpm tasks`. Do not edit by hand.

| Task                                                                                            | Depends on      | Status   |
| ----------------------------------------------------------------------------------------------- | --------------- | -------- |
| [embedding/T-001](./T-001-create-the-package.md): Create the embedding package with vector math | —               | 🟢 ready |
| [embedding/T-002](./T-002-vector-search.md): Add nearest-vector search and an index             | embedding/T-001 | ⬜ todo  |
| [embedding/T-003](./T-003-storage-and-clustering.md): Add vector storage and clustering         | embedding/T-001 | ⬜ todo  |
| [embedding/T-004](./T-004-batching.md): Add batched embedding                                   | embedding/T-001 | ⬜ todo  |

<!-- END GENERATED tasks -->

<br />

<h2 id="zoom">🔭 Zoom</h2>

- Up: [brain](../../README.md) · [product](../../product.md)
- Manual: none yet; embedding/T-001 writes `docs/project/embedding/`
