import type { GetJaccardSimilarityArgumentsType } from "./get-jaccard-similarity.type.js";
import { resolveIteratee } from "../utils/iteratee.util.js";

/**
 * Returns the Jaccard similarity of two arrays as sets.
 *
 * The result is the size of the intersection divided by the size of the union,
 * a number from `0` to `1`. Duplicates count once. Equality is SameValueZero,
 * or the `by` key under SameValueZero. Two empty arrays are identical sets and
 * give `1`. One empty array and one non-empty array give `0`. The work is
 * linear in the lengths. The inputs are not mutated.
 *
 * @returns A number from `0` through `1`.
 * @example
 * getJaccardSimilarity({ first: [1, 2, 3], second: [2, 3, 4] }) // 0.5
 * getJaccardSimilarity({ first: [1, 1, 2], second: [2] }) // 0.5
 * getJaccardSimilarity({ first: [], second: [] }) // 1
 * getJaccardSimilarity({ first: [], second: [1] }) // 0
 * @see {@link getCosineSimilarity} Compares two vectors by the angle between them.
 * @see {@link getIntersection} Returns the shared items.
 * @see {@link getUnion} Returns every distinct item of both arrays.
 */
export function getJaccardSimilarity<Item>({
    first,
    second,
    by,
}: GetJaccardSimilarityArgumentsType<Item>): number {
    const firstKeys = readKeys(first, by);
    const secondKeys = readKeys(second, by);
    const firstSet = new Set(firstKeys);
    const secondSet = new Set(secondKeys);
    if (firstSet.size === 0 && secondSet.size === 0) return 1;

    let intersectionSize = 0;
    for (const key of firstSet) {
        if (secondSet.has(key)) intersectionSize += 1;
    }

    const unionSize = firstSet.size + secondSet.size - intersectionSize;

    return intersectionSize / unionSize;
}

/** The values that stand for the items: the items themselves, or `by`. */
function readKeys<Item>(
    array: readonly Item[],
    by: GetJaccardSimilarityArgumentsType<Item>["by"],
): readonly unknown[] {
    if (by === undefined) return array;

    return array.map(resolveIteratee(by));
}
