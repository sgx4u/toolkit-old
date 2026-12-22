import {
    damerauLevenshteinDistance,
    exceedsComparisonBound,
} from "../utils/distance.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetDamerauLevenshteinDistanceArgumentsType } from "./get-damerau-levenshtein-distance.type.js";

/**
 * Returns the Damerau-Levenshtein distance between two texts.
 *
 * Insertions, deletions and substitutions cost 1. Swapping two adjacent
 * units also costs 1, so `"ab"` and `"ba"` have distance 1, and text may
 * still be inserted between the swapped units, so `"ca"` and `"abc"` have
 * distance 2. When the product of the two unit lengths is over the
 * comparison bound, the result is `undefined`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * getDamerauLevenshteinDistance({ first: "ab", second: "ba" }) // 1
 * getDamerauLevenshteinDistance({ first: "ca", second: "abc" }) // 2
 * getDamerauLevenshteinDistance({ first: "kitten", second: "sitting" }) // 3
 * @see {@link getLevenshteinDistance} Counts insertions, deletions and substitutions.
 * @see {@link getHammingDistance} Counts substitutions when the lengths match.
 * @see {@link getSimilarity} Returns a score from 0 to 1 for a chosen algorithm.
 */
export function getDamerauLevenshteinDistance({
    first,
    second,
    unit = "grapheme",
}: GetDamerauLevenshteinDistanceArgumentsType): number | undefined {
    const firstUnits = splitIntoUnits(first, unit);
    const secondUnits = splitIntoUnits(second, unit);
    if (exceedsComparisonBound(firstUnits.length, secondUnits.length)) {
        return undefined;
    }

    return damerauLevenshteinDistance({
        first: firstUnits,
        second: secondUnits,
    });
}
