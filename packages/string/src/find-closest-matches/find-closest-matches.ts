import type { ClosestMatchType } from "../types/similarity.type.js";
import { toCount } from "../utils/count.util.js";
import { scoreCandidates } from "../utils/similarity.util.js";
import type { FindClosestMatchesArgumentsType } from "./find-closest-matches.type.js";

/**
 * Returns the closest candidates, best first.
 *
 * An empty candidate list returns an empty array. A score below
 * `minimumScore` is skipped. A candidate whose comparison with `text` is
 * over the comparison bound is skipped. A tie keeps the earlier candidate
 * first. Both texts are compared by graphemes. The candidate list is not
 * changed. Nothing throws.
 *
 * @example
 * findClosestMatches({ text: "cat", candidates: ["car", "dog", "cab"], limit: 2 }).map((match) => match.text) // ["car", "cab"]
 * findClosestMatches({ text: "cat", candidates: [] }) // []
 * @see {@link findClosestMatch} Returns the single closest candidate.
 * @see {@link getSimilarity} Scores one pair of texts from 0 to 1.
 * @see {@link findFuzzyMatches} Ranks candidates by a command-palette query.
 */
export function findClosestMatches({
    text,
    candidates,
    algorithm = "jaro-winkler",
    minimumScore = 0,
    limit = 5,
}: FindClosestMatchesArgumentsType): ClosestMatchType[] {
    const matches = scoreCandidates({
        text,
        algorithm,
        minimumScore,
        candidates,
    });
    matches.sort((left, right) => right.score - left.score);

    return matches.slice(0, toCount(limit));
}
