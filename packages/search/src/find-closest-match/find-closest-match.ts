import type { ClosestMatchType } from "../types/closest-match.type.js";
import { scoreCandidates } from "../utils/score-candidates.util.js";
import type { FindClosestMatchArgumentsType } from "./find-closest-match.type.js";

/**
 * Returns the candidate closest to `text`.
 *
 * The highest score wins. When two scores are equal, the earlier candidate
 * wins. An empty candidate list returns `undefined`. A score below
 * `minimumScore` is skipped. A candidate whose comparison with `text` is
 * over the comparison bound is skipped. Both texts are compared by
 * graphemes, without case unless `ignoreCase` is `false`. Composed and
 * decomposed accented letters are equal, and so are full-width and ordinary
 * letters and digits. Soft hyphens and other invisible
 * characters are not compared. The candidate list
 * is not changed. Nothing throws.
 *
 * @example
 * findClosestMatch({ text: "cat", candidates: ["car", "dog"] })?.text // "car"
 * findClosestMatch({ text: "NEW YORK", candidates: ["Newark", "New York"] })?.text // "New York"
 * findClosestMatch({ text: "cat", candidates: [] }) // undefined
 * @see {@link findClosestMatches} Returns several candidates, best first.
 */
export function findClosestMatch({
    text,
    candidates,
    algorithm = "jaro-winkler",
    minimumScore = 0,
    ignoreCase = true,
}: FindClosestMatchArgumentsType): ClosestMatchType | undefined {
    let best: ClosestMatchType | undefined;
    for (const match of scoreCandidates({
        text,
        algorithm,
        minimumScore,
        candidates,
        ignoreCase,
    })) {
        if (best === undefined || match.score > best.score) best = match;
    }

    return best;
}
