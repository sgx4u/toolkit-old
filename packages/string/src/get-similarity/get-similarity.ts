import type { SimilarityAlgorithmType } from "../types/similarity.type.js";
import {
    diceCoefficient,
    exceedsComparisonBound,
    jaroWinklerSimilarity,
    normalizedLevenshteinSimilarity,
} from "../utils/distance.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetSimilarityArgumentsType } from "./get-similarity.type.js";

/**
 * Returns a similarity score from 0 to 1.
 *
 * `"jaro-winkler"`, the default, suits short text such as names. `"dice"` is
 * the Sørensen–Dice coefficient. `"normalized-levenshtein"` is
 * `1 - distance / max(length, length)`. Two empty texts score 1. When the
 * product of the two unit lengths is over the comparison bound, the result
 * is `undefined`. Nothing throws and no input is mutated.
 *
 * @example
 * getSimilarity({ first: "abc", second: "abc" }) // 1
 * getSimilarity({ first: "night", second: "nacht", algorithm: "dice" }) // 0.25
 * getSimilarity({ first: "", second: "" }) // 1
 * @see {@link getLevenshteinDistance} Counts insertions, deletions and substitutions.
 * @see {@link getDamerauLevenshteinDistance} Also counts a transposition of two adjacent units.
 * @see {@link getHammingDistance} Counts substitutions when the lengths match.
 * @see {@link isEqualText} Reports whether two texts are equal after normalization.
 */
export function getSimilarity({
    first,
    second,
    algorithm = "jaro-winkler",
    unit = "grapheme",
}: GetSimilarityArgumentsType): number | undefined {
    const firstUnits = splitIntoUnits(first, unit);
    const secondUnits = splitIntoUnits(second, unit);
    if (exceedsComparisonBound(firstUnits.length, secondUnits.length)) {
        return undefined;
    }

    return scoreUnits({
        first: firstUnits,
        second: secondUnits,
        algorithm,
    });
}

/**
 * Scores two unit sequences from 0 to 1 with the chosen algorithm.
 *
 * An unknown algorithm uses Jaro-Winkler, the default.
 */
function scoreUnits({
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
