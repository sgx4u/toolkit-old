import type { StringUnitType } from "../types/string-unit.type.js";
import type {
    ClosestMatchType,
    SimilarityAlgorithmType,
} from "../types/similarity.type.js";
import {
    diceCoefficient,
    exceedsComparisonBound,
    jaroWinklerSimilarity,
    normalizedLevenshteinSimilarity,
} from "./distance.util.js";
import { splitIntoUnits } from "./units.util.js";

/**
 * Scores each candidate against `text`, in list order.
 *
 * A candidate whose unit product with `text` is over the comparison bound
 * is skipped.
 */
export function scoreCandidates({
    text,
    algorithm,
    minimumScore,
    candidates,
    unit = "grapheme",
}: {
    text: string;
    algorithm: SimilarityAlgorithmType;
    minimumScore: number;
    candidates: readonly string[];
    unit?: StringUnitType;
}): ClosestMatchType[] {
    const first = splitIntoUnits(text, unit);
    const matches: ClosestMatchType[] = [];
    for (let index = 0; index < candidates.length; index += 1) {
        const candidate = candidates[index] as string;
        const second = splitIntoUnits(candidate, unit);
        if (exceedsComparisonBound(first.length, second.length)) continue;

        const score = scoreUnits({ first, second, algorithm });
        if (score >= minimumScore) {
            matches.push({ text: candidate, index, score });
        }
    }

    return matches;
}

/**
 * Scores two unit sequences from 0 to 1 with the chosen algorithm.
 *
 * An unknown algorithm uses Jaro-Winkler, the default.
 */
export function scoreUnits({
    first,
    second,
    algorithm,
}: {
    first: readonly string[];
    second: readonly string[];
    algorithm: SimilarityAlgorithmType;
}): number {
    if (algorithm === "dice") return diceCoefficient({ first, second });
    if (algorithm === "normalized-levenshtein") {
        return normalizedLevenshteinSimilarity({ first, second });
    }

    return jaroWinklerSimilarity({ first, second });
}
