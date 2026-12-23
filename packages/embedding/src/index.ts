export { getDotProduct } from "./get-dot-product/get-dot-product.js";
export type { GetDotProductArgumentsType } from "./get-dot-product/get-dot-product.type.js";
export { normalizeVector } from "./normalize-vector/normalize-vector.js";
export { getMeanVector } from "./get-mean-vector/get-mean-vector.js";
export type { GetMeanVectorArgumentsType } from "./get-mean-vector/get-mean-vector.type.js";
export { getEuclideanDistance } from "./get-euclidean-distance/get-euclidean-distance.js";
export type { GetEuclideanDistanceArgumentsType } from "./get-euclidean-distance/get-euclidean-distance.type.js";
export { findNearestVectors } from "./find-nearest-vectors/find-nearest-vectors.js";
export type {
    FindNearestVectorsArgumentsType,
    SimilarityMetricType,
} from "./find-nearest-vectors/find-nearest-vectors.type.js";
export { createVectorIndex } from "./create-vector-index/create-vector-index.js";
export type {
    VectorIndexEntryType,
    VectorIndexSearchArgumentsType,
    VectorIndexType,
    VectorMatchType,
} from "./create-vector-index/create-vector-index.type.js";
export { combineScores } from "./combine-scores/combine-scores.js";
export type { CombineScoresArgumentsType } from "./combine-scores/combine-scores.type.js";
export { deduplicateBySimilarity } from "./deduplicate-by-similarity/deduplicate-by-similarity.js";
export type { DeduplicateBySimilarityArgumentsType } from "./deduplicate-by-similarity/deduplicate-by-similarity.type.js";
export { quantizeVector } from "./quantize-vector/quantize-vector.js";
export type { QuantizedVectorType } from "./quantize-vector/quantize-vector.type.js";
export { dequantizeVector } from "./dequantize-vector/dequantize-vector.js";
export type { DequantizeVectorArgumentsType } from "./dequantize-vector/dequantize-vector.type.js";
export { toBinaryVector } from "./to-binary-vector/to-binary-vector.js";
export { getHammingSimilarity } from "./get-hamming-similarity/get-hamming-similarity.js";
export type { GetHammingSimilarityArgumentsType } from "./get-hamming-similarity/get-hamming-similarity.type.js";
export { truncateDimensions } from "./truncate-dimensions/truncate-dimensions.js";
export type { TruncateDimensionsArgumentsType } from "./truncate-dimensions/truncate-dimensions.type.js";
export { encodeVector } from "./encode-vector/encode-vector.js";
export { decodeVector } from "./decode-vector/decode-vector.js";
export { clusterVectors } from "./cluster-vectors/cluster-vectors.js";
export type {
    ClusterVectorsArgumentsType,
    VectorClusterType,
} from "./cluster-vectors/cluster-vectors.type.js";
export { groupBySimilarity } from "./group-by-similarity/group-by-similarity.js";
export type {
    GroupBySimilarityArgumentsType,
    SimilarityGroupsType,
} from "./group-by-similarity/group-by-similarity.type.js";
export { embedInBatches } from "./embed-in-batches/embed-in-batches.js";
export type { EmbedInBatchesArgumentsType } from "./embed-in-batches/embed-in-batches.type.js";
export { createEmbeddingCache } from "./create-embedding-cache/create-embedding-cache.js";
export type {
    CachedEmbedType,
    CachedVectorType,
    CreateEmbeddingCacheArgumentsType,
    EmbeddingStoreType,
} from "./create-embedding-cache/create-embedding-cache.type.js";
export type { EmbedType } from "./types/embed.type.js";
export type { ScoredItemType } from "./types/scored-item.type.js";
export type { VectorType } from "./types/vector.type.js";
