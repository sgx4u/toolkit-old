import type { ClosestMatchType } from "../types/similarity.type.js";
import { scoreCandidates } from "../utils/similarity.util.js";
import type { FindClosestMatchArgumentsType } from "./find-closest-match.type.js";

/**
 * Returns the candidate closest to `text`.
 *
 * The highest score wins. When two scores are equal, the earlier candidate
 * wins. An empty candidate list returns `undefined`. A score below
 * `minimumScore` is skipped. A candidate whose comparison with `text` is
 * over the comparison bound is skipped. Both texts are compared by
 * graphemes. The candidate list is not changed. Nothing throws.
 *
 * @example
 * findClosestMatch({ text: "cat", candidates: ["car", "dog"] })?.text // "car"
 * findClosestMatch({ text: "cat", candidates: [] }) // undefined
 * @see {@link findClosestMatches} Returns several candidates, best first.
 * @see {@link getSimilarity} Scores one pair of texts from 0 to 1.
 */
export function findClosestMatch({
    text,
    candidates,
    algorithm = "jaro-winkler",
    minimumScore = 0,
}: FindClosestMatchArgumentsType): ClosestMatchType | undefined {
    let best: ClosestMatchType | undefined;
    for (const match of scoreCandidates({
        text,
        algorithm,
        minimumScore,
        candidates,
    })) {
        if (best === undefined || match.score > best.score) best = match;
    }

    return best;
}
