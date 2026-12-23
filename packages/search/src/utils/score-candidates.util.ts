import {
    getSimilarity,
    type SimilarityAlgorithmType,
} from "@sgx4u/string-toolkit";
import type { ClosestMatchType } from "../types/closest-match.type.js";
import { foldCase } from "./search-words.util.js";

/**
 * Scores each candidate against `text`, in list order.
 *
 * A candidate that `getSimilarity` finds too long to compare with `text` is
 * skipped.
 */
export function scoreCandidates({
    text,
    algorithm,
    minimumScore,
    candidates,
    ignoreCase,
}: {
    text: string;
    algorithm: SimilarityAlgorithmType;
    minimumScore: number;
    candidates: readonly string[];
    ignoreCase: boolean;
}): ClosestMatchType[] {
    const fold = (value: string): string =>
        ignoreCase ? foldCase(value) : value;
    const first = fold(text);
    const matches: ClosestMatchType[] = [];
    for (const [index, candidate] of candidates.entries()) {
        const score = getSimilarity({
            first,
            second: fold(candidate),
            algorithm,
        });
        if (score !== undefined && score >= minimumScore) {
            matches.push({ text: candidate, index, score });
        }
    }

    return matches;
}
