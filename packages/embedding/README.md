<div align="center">
<h1 align="center">⚙️ @sgx4u/embedding-toolkit ⚙️</h1>

<h3 align="center">Compares, searches, shrinks and groups embedding vectors in memory, and embeds texts in batches with your own model call.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/toolkit/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/toolkit/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="https://github.com/sgx4u/toolkit#readme">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/embedding-toolkit` is 19 functions for embedding vectors, the lists of numbers a model gives for a text: find the closest ones, merge search results, store them in less space, group them and embed texts in batches. It never calls a model itself; you pass the call as a function. Every function is a named export of one entry point, so a bundler keeps only the ones you import. It depends only on other `@sgx4u` packages.

Every function is documented by the JSDoc above it in its source file. Your editor shows it on hover.

Versions follow [semantic versioning](https://semver.org): a breaking change needs a new major version.

<br />

<h2 id="installation">📥 Installation</h2>

```sh
pnpm add @sgx4u/embedding-toolkit       # pnpm
npm install @sgx4u/embedding-toolkit    # npm
yarn add @sgx4u/embedding-toolkit       # yarn
```

Requires Node `>=22.12`. The package publishes ESM (`import`) and CommonJS (`require`). Its types need TypeScript 5.7 or newer.

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import {
    createEmbeddingCache,
    embedInBatches,
    findNearestVectors,
} from "@sgx4u/embedding-toolkit";

// Your own model call: one vector for each text, in order.
const embed = createEmbeddingCache({
    embed: async (texts, { signal }) => callYourModel(texts, signal),
    model: "my-model",
});

const documents = ["How to reset a password", "Opening hours"];
const vectors = await embedInBatches({ texts: documents, embed });

findNearestVectors({
    items: documents.map((text, at) => ({ text, vector: vectors[at]! })),
    getVector: (item) => item.vector,
    query: (await embed(["forgot my login"]))[0]!,
    count: 1,
});
// [{ item: { text: "How to reset a password", vector: [...] }, score: ... }]
```

<br />

<h2 id="conventions">📏 Conventions</h2>

- **Vectors are number arrays or typed arrays**, such as `Float32Array`.
- **One length.** Vectors of different lengths are a `RangeError`.
- **A zero vector has no direction.** Its cosine similarity with anything is `0`, and normalizing it gives zeros.
- **A wrong argument is an error, not a wrong answer.** A search over a vector that holds `NaN`, or a count of `0`, throws a `RangeError`.
- **Nothing is mutated.** No function changes its input.
- **Exact, in memory.** A search compares every vector. It suits up to a few hundred thousand of them; past that, use a vector database.
- **Cosine similarity of two vectors** is `getCosineSimilarity` of [`@sgx4u/search-toolkit`](https://github.com/sgx4u/toolkit/tree/develop/packages/search#readme).

<br />

<h2 id="functions">📘 Functions</h2>

Every function links to its source file, where its JSDoc holds the description, the arguments, the examples and the edge cases. [FUNCTIONS.md](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/FUNCTIONS.md) lists all 19 in one table; `pnpm functions` writes it and these lines.

<h3 id="search">Search</h3>

Find and merge the closest matches.

- [`findNearestVectors`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/find-nearest-vectors/find-nearest-vectors.ts) — Returns the items whose vectors are the closest to a query vector, best first.
- [`createVectorIndex`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/create-vector-index/create-vector-index.ts) — Creates an in-memory index of vectors that are added, removed and searched by id.
- [`combineScores`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/combine-scores/combine-scores.ts) — Merges the scored results of several searches into one list by weight, for hybrid search.
- [`deduplicateBySimilarity`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/deduplicate-by-similarity/deduplicate-by-similarity.ts) — Drops the items that are nearly the same as an earlier one, by the cosine similarity of their vectors.

<h3 id="math">Vector math</h3>

Measure, scale and average vectors.

- [`getDotProduct`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/get-dot-product/get-dot-product.ts) — Returns the dot product of two vectors.
- [`getEuclideanDistance`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/get-euclidean-distance/get-euclidean-distance.ts) — Returns the straight-line distance between two vectors.
- [`normalizeVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/normalize-vector/normalize-vector.ts) — Returns a vector scaled to length 1.
- [`getMeanVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/get-mean-vector/get-mean-vector.ts) — Returns the average of a list of vectors, such as one vector for a document from the vectors of its chunks.

<h3 id="storage">Storage</h3>

Make vectors smaller and write them as text.

- [`quantizeVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/quantize-vector/quantize-vector.ts) — Stores a vector as 8-bit integers with one scale, a quarter of the size of 32-bit floats.
- [`dequantizeVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/dequantize-vector/dequantize-vector.ts) — Restores the numbers of a vector stored by {@link quantizeVector}.
- [`toBinaryVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/to-binary-vector/to-binary-vector.ts) — Stores a vector as one bit for each number, 32 times smaller than 32-bit floats.
- [`getHammingSimilarity`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/get-hamming-similarity/get-hamming-similarity.ts) — Returns the share of bits that two binary vectors have in common.
- [`truncateDimensions`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/truncate-dimensions/truncate-dimensions.ts) — Keeps the first numbers of a vector and scales the result to length 1 again.
- [`encodeVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/encode-vector/encode-vector.ts) — Writes a vector as Base64 of 32-bit floats, a third of the size of its JSON.
- [`decodeVector`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/decode-vector/decode-vector.ts) — Reads a vector from Base64 of 32-bit floats, as {@link encodeVector} writes it and embedding APIs send it.

<h3 id="grouping">Grouping</h3>

Put alike items together.

- [`groupBySimilarity`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/group-by-similarity/group-by-similarity.ts) — Groups items whose vectors are alike, without a number of groups chosen first.
- [`clusterVectors`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/cluster-vectors/cluster-vectors.ts) — Splits items into a chosen number of clusters of alike vectors, by k-means on cosine similarity.

<h3 id="batching">Batching</h3>

Embed many texts with your own model call.

- [`embedInBatches`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/embed-in-batches/embed-in-batches.ts) — Embeds many texts with your `embed` function, a batch at a time, and returns the vectors in the order of the texts.
- [`createEmbeddingCache`](https://github.com/sgx4u/toolkit/blob/release/embedding-toolkit/v1/packages/embedding/src/create-embedding-cache/create-embedding-cache.ts) — Wraps your `embed` function so that a text embedded before is read from a store, not embedded again.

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
