import type { GetCorrelationArgumentsType } from "./get-correlation.type.js";
import { readPairedMoments } from "../utils/paired-moments.util.js";

/**
 * Returns the Pearson correlation of two values per item.
 *
 * The result is between `-1` and `1`. Fewer than two items, or no spread in
 * either value, has no correlation and gives `undefined`, as `getVariance`
 * gives when there is no answer. The sums use a running mean, so values that
 * share a large offset stay accurate. The input is not mutated.
 *
 * @example
 * getCorrelation({
 *     array: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }],
 *     x: "x",
 *     y: "y",
 * }) // 1
 * getCorrelation({ array: [{ x: 1, y: 1 }], x: "x", y: "y" }) // undefined
 * @see {@link getLinearRegression} Fits the least-squares line of the same two values.
 * @see {@link getVariance} Measures the spread of one value.
 * @see {@link getCosineSimilarity} Compares two vectors by the angle between them.
 */
export function getCorrelation<Item>({
    array,
    x,
    y,
}: GetCorrelationArgumentsType<Item>): number | undefined {
    const moments = readPairedMoments({ array, x, y });
    if (moments === undefined) return undefined;

    const { sumSquaredX, sumSquaredY, sumProducts } = moments;
    if (sumSquaredX === 0 || sumSquaredY === 0) return undefined;

    return sumProducts / Math.sqrt(sumSquaredX * sumSquaredY);
}
