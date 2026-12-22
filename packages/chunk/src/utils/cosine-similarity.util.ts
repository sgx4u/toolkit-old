/**
 * The cosine similarity of two vectors of the same length, from -1 to 1.
 *
 * A zero vector has no direction, so its similarity with any vector is 0.
 *
 * @throws {@link RangeError} When the two vectors have different lengths.
 */
export function cosineSimilarity(
    functionName: string,
    left: ArrayLike<number>,
    right: ArrayLike<number>,
): number {
    if (left.length !== right.length) {
        throw new RangeError(
            `${functionName}: vectors must have the same length, received ${left.length} and ${right.length}`,
        );
    }

    let dotProduct = 0;
    let leftSquared = 0;
    let rightSquared = 0;
    for (let index = 0; index < left.length; index += 1) {
        const leftValue = left[index]!;
        const rightValue = right[index]!;
        dotProduct += leftValue * rightValue;
        leftSquared += leftValue * leftValue;
        rightSquared += rightValue * rightValue;
    }

    if (leftSquared === 0 || rightSquared === 0) return 0;

    return dotProduct / (Math.sqrt(leftSquared) * Math.sqrt(rightSquared));
}

/** The Euclidean length of a vector. */
export function vectorLength(vector: ArrayLike<number>): number {
    let squared = 0;
    for (let index = 0; index < vector.length; index += 1) {
        squared += vector[index]! * vector[index]!;
    }

    return Math.sqrt(squared);
}

/**
 * The cosine similarity of two vectors whose lengths are already known.
 *
 * The caller checks that the vectors have the same number of components.
 */
export function cosineSimilarityOfLengths(
    left: ArrayLike<number>,
    right: ArrayLike<number>,
    leftLength: number,
    rightLength: number,
): number {
    if (leftLength === 0 || rightLength === 0) return 0;

    let dotProduct = 0;
    for (let index = 0; index < left.length; index += 1) {
        dotProduct += left[index]! * right[index]!;
    }

    return dotProduct / (leftLength * rightLength);
}
