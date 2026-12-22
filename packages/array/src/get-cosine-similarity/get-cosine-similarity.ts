import type { GetCosineSimilarityArgumentsType } from "./get-cosine-similarity.type.js";

/**
 * Returns the cosine similarity of two vectors, for comparing embeddings.
 *
 * The result is between `-1` and `1`, clamped to that range against rounding.
 * An empty vector, vectors of different lengths, or a vector of all zeros has
 * no similarity and gives `undefined`, as {@link getCorrelation} gives
 * `undefined` when there is no answer. The components are scaled by the
 * largest absolute value of each vector, so components near `1e200` do not
 * overflow. The work is linear in the length. The inputs are not mutated.
 *
 * @returns A number from `-1` through `1`, or `undefined` when there is no
 * similarity.
 * @example
 * getCosineSimilarity({ first: [1, 0], second: [1, 0] }) // 1
 * getCosineSimilarity({ first: [1, 0], second: [0, 1] }) // 0
 * getCosineSimilarity({ first: [1, 0], second: [-1, 0] }) // -1
 * getCosineSimilarity({ first: [], second: [] }) // undefined
 * @see {@link getCorrelation} Measures how closely two values move together.
 * @see {@link getJaccardSimilarity} Compares two arrays as sets.
 */
export function getCosineSimilarity({
    first,
    second,
}: GetCosineSimilarityArgumentsType): number | undefined {
    if (first.length === 0 || second.length === 0) return undefined;
    if (first.length !== second.length) return undefined;

    let largestFirst = 0;
    let largestSecond = 0;
    for (let index = 0; index < first.length; index += 1) {
        const absoluteFirst = Math.abs(first[index] as number);
        const absoluteSecond = Math.abs(second[index] as number);
        if (absoluteFirst > largestFirst) largestFirst = absoluteFirst;
        if (absoluteSecond > largestSecond) largestSecond = absoluteSecond;
    }
    if (largestFirst === 0 || largestSecond === 0) return undefined;

    let dotProduct = 0;
    let squaredFirst = 0;
    let squaredSecond = 0;
    for (let index = 0; index < first.length; index += 1) {
        const scaledFirst = (first[index] as number) / largestFirst;
        const scaledSecond = (second[index] as number) / largestSecond;
        dotProduct += scaledFirst * scaledSecond;
        squaredFirst += scaledFirst * scaledFirst;
        squaredSecond += scaledSecond * scaledSecond;
    }

    const similarity = dotProduct / Math.sqrt(squaredFirst * squaredSecond);

    return Math.min(1, Math.max(-1, similarity));
}
