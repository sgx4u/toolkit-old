import {
    exceedsComparisonBound,
    longestCommonSubsequence,
} from "../utils/distance.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { GetLongestCommonSubsequenceArgumentsType } from "./get-longest-common-subsequence.type.js";

/**
 * Returns the longest common subsequence of two texts.
 *
 * The match does not have to be contiguous. When several subsequences
 * share the winning length, the one that appears first in `first` is
 * kept. Two empty texts return `""`. When the product of the two unit
 * lengths is over the comparison bound, the result is `undefined`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * getLongestCommonSubsequence({ first: "abc", second: "ac" }) // "ac"
 * getLongestCommonSubsequence({ first: "AGGTAB", second: "GXTXAYB" }) // "GTAB"
 * getLongestCommonSubsequence({ first: "", second: "" }) // ""
 * @see {@link getLongestCommonSubstring} Returns the longest contiguous shared run.
 * @see {@link getLevenshteinDistance} Counts the edits that turn one text into the other.
 * @see {@link diffText} Returns the equal, inserted and deleted parts of two texts.
 */
export function getLongestCommonSubsequence({
    first,
    second,
    unit = "grapheme",
}: GetLongestCommonSubsequenceArgumentsType): string | undefined {
    const firstUnits = splitIntoUnits(first, unit);
    const secondUnits = splitIntoUnits(second, unit);
    if (exceedsComparisonBound(firstUnits.length, secondUnits.length)) {
        return undefined;
    }

    return longestCommonSubsequence({
        first: firstUnits,
        second: secondUnits,
    });
}
