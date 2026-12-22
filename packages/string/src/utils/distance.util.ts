import { maximumComparisonCells } from "../constants/limits.constant.js";

/**
 * Whether two unit lengths fill more cells than a comparison may fill.
 *
 * @example
 * exceedsComparisonBound(2, 2) // false
 */
export function exceedsComparisonBound(
    firstLength: number,
    secondLength: number,
): boolean {
    return firstLength * secondLength > maximumComparisonCells;
}

/**
 * Damerau-Levenshtein distance: insertions, deletions, substitutions, and
 * transpositions of two adjacent units each cost 1, and text may still be
 * edited between the swapped units, so `"ca"` to `"abc"` is 2.
 *
 * This is the unrestricted distance (Lowrance-Wagner), not the optimal
 * string alignment variant, so it obeys the triangle inequality.
 */
export function damerauLevenshteinDistance({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    const differing = removeSharedEnds({ first, second });
    const firstLength = differing.first.length;
    const secondLength = differing.second.length;
    if (firstLength === 0) return secondLength;
    if (secondLength === 0) return firstLength;

    const impossibleDistance = firstLength + secondLength;
    const width = secondLength + 2;
    const distances = new Int32Array((firstLength + 2) * width);
    distances[0] = impossibleDistance;
    for (let firstIndex = 0; firstIndex <= firstLength; firstIndex += 1) {
        distances[(firstIndex + 1) * width] = impossibleDistance;
        distances[(firstIndex + 1) * width + 1] = firstIndex;
    }

    for (let secondIndex = 0; secondIndex <= secondLength; secondIndex += 1) {
        distances[secondIndex + 1] = impossibleDistance;
        distances[width + secondIndex + 1] = secondIndex;
    }

    const lastRowByUnit = new Map<string, number>();
    for (let firstIndex = 1; firstIndex <= firstLength; firstIndex += 1) {
        const firstUnit = differing.first[firstIndex - 1] as string;
        let lastMatchingColumn = 0;
        for (
            let secondIndex = 1;
            secondIndex <= secondLength;
            secondIndex += 1
        ) {
            const secondUnit = differing.second[secondIndex - 1] as string;
            const swapRow = lastRowByUnit.get(secondUnit) ?? 0;
            const swapColumn = lastMatchingColumn;
            const cost = firstUnit === secondUnit ? 0 : 1;
            if (cost === 0) lastMatchingColumn = secondIndex;

            distances[(firstIndex + 1) * width + secondIndex + 1] = Math.min(
                (distances[firstIndex * width + secondIndex] as number) + cost,
                (distances[(firstIndex + 1) * width + secondIndex] as number) +
                    1,
                (distances[firstIndex * width + secondIndex + 1] as number) + 1,
                (distances[swapRow * width + swapColumn] as number) +
                    (firstIndex - swapRow - 1) +
                    1 +
                    (secondIndex - swapColumn - 1),
            );
        }

        lastRowByUnit.set(firstUnit, firstIndex);
    }

    return distances[(firstLength + 1) * width + secondLength + 1] as number;
}

/**
 * Hamming distance, or `undefined` when the lengths differ.
 */
export function hammingDistance({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number | undefined {
    if (first.length !== second.length) return undefined;

    let distance = 0;
    for (let index = 0; index < first.length; index += 1) {
        if (first[index] !== second[index]) {
            distance += 1;
        }
    }

    return distance;
}

/**
 * Jaro-Winkler similarity from 0 to 1.
 *
 * The prefix scale is 0.1 and the shared prefix is capped at 4 units.
 */
export function jaroWinklerSimilarity({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    if (first.length === 0 && second.length === 0) return 1;

    const jaro = jaroSimilarity({ first, second });
    let prefix = 0;
    const limit = Math.min(4, first.length, second.length);
    while (prefix < limit && first[prefix] === second[prefix]) {
        prefix += 1;
    }

    return jaro + prefix * 0.1 * (1 - jaro);
}

/**
 * Sørensen–Dice coefficient on bigrams, from 0 to 1.
 */
export function diceCoefficient({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    if (first.length < 2 && second.length < 2) {
        return first.length === second.length && first[0] === second[0] ? 1 : 0;
    }

    const firstBigrams = bigramCounts(first);
    const secondBigrams = bigramCounts(second);
    let overlap = 0;
    let firstTotal = 0;
    let secondTotal = 0;
    for (const count of firstBigrams.values()) {
        firstTotal += count;
    }

    for (const count of secondBigrams.values()) {
        secondTotal += count;
    }

    for (const [bigram, count] of firstBigrams) {
        overlap += Math.min(count, secondBigrams.get(bigram) ?? 0);
    }

    return (2 * overlap) / (firstTotal + secondTotal);
}

/**
 * Longest common subsequence, not necessarily contiguous.
 *
 * Ties keep the match that appears first in `first`.
 */
export function longestCommonSubsequence({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): string {
    const scores = Array.from(
        { length: first.length + 1 },
        () => new Uint32Array(second.length + 1),
    );
    for (let firstIndex = first.length - 1; firstIndex >= 0; firstIndex -= 1) {
        for (
            let secondIndex = second.length - 1;
            secondIndex >= 0;
            secondIndex -= 1
        ) {
            const row = scores[firstIndex] as Uint32Array;
            const nextRow = scores[firstIndex + 1] as Uint32Array;
            if (first[firstIndex] === second[secondIndex]) {
                row[secondIndex] = (nextRow[secondIndex + 1] as number) + 1;
            } else {
                row[secondIndex] = Math.max(
                    nextRow[secondIndex] as number,
                    row[secondIndex + 1] as number,
                );
            }
        }
    }

    const units: string[] = [];
    let firstIndex = 0;
    let secondIndex = 0;
    while (firstIndex < first.length && secondIndex < second.length) {
        if (first[firstIndex] === second[secondIndex]) {
            units.push(first[firstIndex] as string);
            firstIndex += 1;
            secondIndex += 1;
        } else if (
            ((scores[firstIndex + 1] as Uint32Array)[secondIndex] as number) >=
            ((scores[firstIndex] as Uint32Array)[secondIndex + 1] as number)
        ) {
            firstIndex += 1;
        } else {
            secondIndex += 1;
        }
    }

    return units.join("");
}

/**
 * Longest contiguous shared run of units.
 *
 * Ties keep the first occurrence in `first`.
 */
export function longestCommonSubstring({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): string {
    const runs = new Uint32Array(second.length + 1);
    let bestEnd = 0;
    let bestLength = 0;
    for (const [firstIndex, firstUnit] of first.entries()) {
        for (let index = second.length; index > 0; index -= 1) {
            const run =
                second[index - 1] === firstUnit
                    ? (runs[index - 1] as number) + 1
                    : 0;
            runs[index] = run;
            if (run > bestLength) {
                bestLength = run;
                bestEnd = firstIndex + 1;
            }
        }
    }

    return first.slice(bestEnd - bestLength, bestEnd).join("");
}

/**
 * Normalized Levenshtein similarity from 0 to 1.
 *
 * Two empty sequences score 1. Otherwise `1 - distance / max(length, length)`.
 */
export function normalizedLevenshteinSimilarity({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    const longest = Math.max(first.length, second.length);
    if (longest === 0) return 1;

    return 1 - levenshteinDistance({ first, second }) / longest;
}

/**
 * Levenshtein distance between two unit sequences.
 *
 * A substitution, insertion, or deletion costs 1. Equal sequences return 0.
 */
export function levenshteinDistance({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    const differing = removeSharedEnds({ first, second });
    if (differing.first.length === 0) return differing.second.length;
    if (differing.second.length === 0) return differing.first.length;

    let previous = Array.from(
        { length: differing.second.length + 1 },
        (_, index) => index,
    );
    for (
        let firstIndex = 0;
        firstIndex < differing.first.length;
        firstIndex += 1
    ) {
        const current = [firstIndex + 1];
        const firstUnit = differing.first[firstIndex];
        for (
            let secondIndex = 0;
            secondIndex < differing.second.length;
            secondIndex += 1
        ) {
            const substitution =
                (previous[secondIndex] as number) +
                (firstUnit === differing.second[secondIndex] ? 0 : 1);
            const deletion = (current[secondIndex] as number) + 1;
            const insertion = (previous[secondIndex + 1] as number) + 1;
            current.push(Math.min(substitution, deletion, insertion));
        }

        previous = current;
    }

    return previous[differing.second.length] as number;
}

/** Jaro similarity from 0 to 1. */
function jaroSimilarity({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): number {
    if (first.length === 0 || second.length === 0) return 0;

    const matchDistance = Math.max(
        0,
        Math.floor(Math.max(first.length, second.length) / 2) - 1,
    );
    const firstMatches = Array.from({ length: first.length }, () => false);
    const secondMatches = Array.from({ length: second.length }, () => false);
    let matches = 0;
    for (let firstIndex = 0; firstIndex < first.length; firstIndex += 1) {
        const start = Math.max(0, firstIndex - matchDistance);
        const end = Math.min(second.length - 1, firstIndex + matchDistance);
        for (let secondIndex = start; secondIndex <= end; secondIndex += 1) {
            if (
                secondMatches[secondIndex] === true ||
                first[firstIndex] !== second[secondIndex]
            ) {
                continue;
            }

            firstMatches[firstIndex] = true;
            secondMatches[secondIndex] = true;
            matches += 1;
            break;
        }
    }

    if (matches === 0) return 0;

    let transpositions = 0;
    let secondIndex = 0;
    for (let firstIndex = 0; firstIndex < first.length; firstIndex += 1) {
        if (firstMatches[firstIndex] !== true) {
            continue;
        }

        while (secondMatches[secondIndex] !== true) {
            secondIndex += 1;
        }

        if (first[firstIndex] !== second[secondIndex]) {
            transpositions += 1;
        }

        secondIndex += 1;
    }

    const transpositionCount = transpositions / 2;
    return (
        (matches / first.length +
            matches / second.length +
            (matches - transpositionCount) / matches) /
        3
    );
}

/** Counts adjacent unit pairs. */
function bigramCounts(units: readonly string[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (let index = 0; index < units.length - 1; index += 1) {
        const bigram = `${units[index] as string}\u0000${units[index + 1] as string}`;
        counts.set(bigram, (counts.get(bigram) ?? 0) + 1);
    }

    return counts;
}

/**
 * Removes the prefix and suffix both sequences share. Edits never need to
 * touch them, so the distance of what is left is the distance of the whole.
 */
function removeSharedEnds({
    first,
    second,
}: {
    first: readonly string[];
    second: readonly string[];
}): { first: readonly string[]; second: readonly string[] } {
    let start = 0;
    while (
        start < first.length &&
        start < second.length &&
        first[start] === second[start]
    ) {
        start += 1;
    }

    let firstEnd = first.length;
    let secondEnd = second.length;
    while (
        firstEnd > start &&
        secondEnd > start &&
        first[firstEnd - 1] === second[secondEnd - 1]
    ) {
        firstEnd -= 1;
        secondEnd -= 1;
    }

    return {
        first: first.slice(start, firstEnd),
        second: second.slice(start, secondEnd),
    };
}
