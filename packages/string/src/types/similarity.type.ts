/**
 * Algorithm used by `getSimilarity` and the closest-match helpers.
 *
 * `"jaro-winkler"` suits short text such as names. `"dice"` compares
 * adjacent pairs of units. `"normalized-levenshtein"` is
 * `1 - distance / max(length, length)`.
 */
export type SimilarityAlgorithmType =
    "jaro-winkler" | "dice" | "normalized-levenshtein";

/**
 * One candidate from a closest-match search.
 *
 * `score` is 0 to 1. A higher score is closer. `index` is the position
 * in the candidate list that was passed in.
 */
export type ClosestMatchType = {
    /** The candidate text. */
    text: string;
    /** Index of `text` in the candidate list. */
    index: number;
    /** Similarity from 0 to 1. Higher is closer. */
    score: number;
};
