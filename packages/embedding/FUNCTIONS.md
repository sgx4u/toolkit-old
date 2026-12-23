# Function reference

Every function `@sgx4u/embedding-toolkit` exports. `pnpm functions` writes this file from the summary of each function's JSDoc; do not edit it by hand. Each name links to its source: the comment above the function gives its behaviour, errors and examples, and the type file beside it documents each argument.

| Function                                                                                  | What it does                                                                                                        |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`clusterVectors`](./src/cluster-vectors/cluster-vectors.ts)                              | Splits items into a chosen number of clusters of alike vectors, by k-means on cosine similarity.                    |
| [`combineScores`](./src/combine-scores/combine-scores.ts)                                 | Merges the scored results of several searches into one list by weight, for hybrid search.                           |
| [`createEmbeddingCache`](./src/create-embedding-cache/create-embedding-cache.ts)          | Wraps your `embed` function so that a text embedded before is read from a store, not embedded again.                |
| [`createVectorIndex`](./src/create-vector-index/create-vector-index.ts)                   | Creates an in-memory index of vectors that are added, removed and searched by id.                                   |
| [`decodeVector`](./src/decode-vector/decode-vector.ts)                                    | Reads a vector from Base64 of 32-bit floats, as {@link encodeVector} writes it and embedding APIs send it.          |
| [`deduplicateBySimilarity`](./src/deduplicate-by-similarity/deduplicate-by-similarity.ts) | Drops the items that are nearly the same as an earlier one, by the cosine similarity of their vectors.              |
| [`dequantizeVector`](./src/dequantize-vector/dequantize-vector.ts)                        | Restores the numbers of a vector stored by {@link quantizeVector}.                                                  |
| [`embedInBatches`](./src/embed-in-batches/embed-in-batches.ts)                            | Embeds many texts with your `embed` function, a batch at a time, and returns the vectors in the order of the texts. |
| [`encodeVector`](./src/encode-vector/encode-vector.ts)                                    | Writes a vector as Base64 of 32-bit floats, a third of the size of its JSON.                                        |
| [`findNearestVectors`](./src/find-nearest-vectors/find-nearest-vectors.ts)                | Returns the items whose vectors are the closest to a query vector, best first.                                      |
| [`getDotProduct`](./src/get-dot-product/get-dot-product.ts)                               | Returns the dot product of two vectors.                                                                             |
| [`getEuclideanDistance`](./src/get-euclidean-distance/get-euclidean-distance.ts)          | Returns the straight-line distance between two vectors.                                                             |
| [`getHammingSimilarity`](./src/get-hamming-similarity/get-hamming-similarity.ts)          | Returns the share of bits that two binary vectors have in common.                                                   |
| [`getMeanVector`](./src/get-mean-vector/get-mean-vector.ts)                               | Returns the average of a list of vectors, such as one vector for a document from the vectors of its chunks.         |
| [`groupBySimilarity`](./src/group-by-similarity/group-by-similarity.ts)                   | Groups items whose vectors are alike, without a number of groups chosen first.                                      |
| [`normalizeVector`](./src/normalize-vector/normalize-vector.ts)                           | Returns a vector scaled to length 1.                                                                                |
| [`quantizeVector`](./src/quantize-vector/quantize-vector.ts)                              | Stores a vector as 8-bit integers with one scale, a quarter of the size of 32-bit floats.                           |
| [`toBinaryVector`](./src/to-binary-vector/to-binary-vector.ts)                            | Stores a vector as one bit for each number, 32 times smaller than 32-bit floats.                                    |
| [`truncateDimensions`](./src/truncate-dimensions/truncate-dimensions.ts)                  | Keeps the first numbers of a vector and scales the result to length 1 again.                                        |
