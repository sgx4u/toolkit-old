<div align="center">
<h1 align="center">⚙️ How @sgx4u/embedding-toolkit Works ⚙️</h1>

<h3 align="center">The rules every function follows, with examples.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_2/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 2 of 2" />
    <img src="https://img.shields.io/badge/DESIGN-7c3aed?style=for-the-badge&labelColor=353535" alt="Design" />
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [Vectors](#vectors)
- [Search](#search)
- [Storing vectors](#storage)
- [Groups](#groups)
- [Embedding texts](#batching)
- [What you can import](#import)

<br />

<h2 id="vectors">🔢 Vectors</h2>

A vector is a number array or a typed array. Three rules hold everywhere. Vectors of different lengths are a `RangeError`. A [zero vector](../../glossary.md#embedding-words) has no direction, so its cosine similarity with anything is `0`. A vector that holds `NaN` is an error wherever it would spoil a result, as in a search. Equal vectors score exactly `1`: a cosine similarity that rounding leaves a hair below 1 counts as 1. Any other minimum score is compared with the score as computed, so a pair right on it can fall just below: `[1, 1, 0]` and `[1, 0, 1]` score `0.49999999999999994`, under a minimum of `0.5`. No function changes what you give it.

<br />

<h2 id="search">🔎 Search</h2>

`findNearestVectors` searches a list once. `createVectorIndex` keeps vectors that are searched again and again.

```ts
import { createVectorIndex } from "@sgx4u/embedding-toolkit";

const index = createVectorIndex();
index.add({ id: "cat", vector: [1, 0] });
index.add({ id: "car", vector: [0, 1] });

index.search({ query: [1, 0], count: 1 });
// [{ id: "cat", score: 1 }]

const saved = index.toJson();
createVectorIndex().fromJson(saved);
// true
```

To join a search by meaning with a search by words, `combineScores` scales the scores of each list from 0 to 1 and takes a weighted mean.

<br />

<h2 id="storage">💾 Storing vectors</h2>

```ts
import {
    decodeVector,
    encodeVector,
    quantizeVector,
    toBinaryVector,
} from "@sgx4u/embedding-toolkit";

encodeVector([1, -2]);
// "AACAPwAAAMA="

decodeVector("AACAPwAAAMA=");
// Float32Array [1, -2]

quantizeVector([0.5, -1, 0]);
// { values: Int8Array [64, -127, 0], scale: 0.007874015748031496 }

toBinaryVector([1, -1, 1, 1, -1, -1, -1, 1, 1]);
// Uint8Array [177, 128]
```

Embedding APIs that send Base64 send 32-bit floats, so `decodeVector` reads their answer. The integers of `quantizeVector` point the same way as the vector, so cosine similarity works on them as they are. `truncateDimensions` is only for models made to be shortened.

<br />

<h2 id="groups">🗂️ Groups</h2>

`groupBySimilarity` finds groups when you do not know how many there are. Every member is close enough to the first item of its group, and items with no company are listed apart. `clusterVectors` splits everything into a number of clusters you choose, and repeats for the same seed.

```ts
import { groupBySimilarity } from "@sgx4u/embedding-toolkit";

groupBySimilarity({
    items: [
        [1, 0],
        [0, 1],
        [1, 0.1],
    ],
    getVector: (vector) => vector,
    minimumScore: 0.9,
});
// { groups: [[[1, 0], [1, 0.1]]], ungrouped: [[0, 1]] }
```

Grouping and removing copies compare every pair, so keep them to a few thousand items.

<br />

<h2 id="batching">📦 Embedding texts</h2>

`embedInBatches` cuts the texts into batches within a number of items and tokens, runs a few at a time and returns the vectors in order. `createEmbeddingCache` wraps your call, so a text seen before is read from a store. A `Map` is a store, and so is an object with `get` and `set` over Redis or a database. The key holds the model, the dimensions and the text.

```ts
import { createEmbeddingCache, embedInBatches } from "@sgx4u/embedding-toolkit";

const embed = createEmbeddingCache({
    embed: async (texts) => texts.map((text) => [text.length]),
    model: "my-model",
});

await embedInBatches({ texts: ["a", "bb", "a"], embed, maxItems: 2 });
// [[1], [2], [1]]
```

<br />

<h2 id="import">📥 What you can import</h2>

One entry point, `@sgx4u/embedding-toolkit`. Every function is a named export, and the package has no side effects, so a bundler keeps only what you import. It depends only on `@sgx4u` packages. The JSDoc above each function documents it.

<br />

<p align="center">
    <a href="./01-what-it-is.md">← Previous: What it is</a>
    &nbsp;&middot;&nbsp;
    <a href="./README.md">↑ Contents</a>
</p>
