import type {
    GetQuartilesArgumentsType,
    QuartilesType,
} from "./get-quartiles.type.js";
import { getPercentile } from "../get-percentile/get-percentile.js";
import { readArrayArguments } from "../utils/arguments.util.js";

/**
 * Returns the quartiles of the numbers in an array and their interquartile
 * range.
 *
 * The points are the 25th, 50th and 75th percentiles, interpolated as
 * {@link getPercentile} does by default. An empty array gives `undefined`. The
 * input is not mutated.
 *
 * @example
 * getQuartiles([1, 2, 3, 4, 5]) // { lower: 2, median: 3, upper: 4, interquartileRange: 2 }
 * getQuartiles([]) // undefined
 * @see {@link getPercentile} Returns any one percentile.
 * @see {@link findOutliers} Uses the quartiles to find outliers.
 */
export function getQuartiles(
    array: readonly number[],
): QuartilesType | undefined;
export function getQuartiles<Item>(
    getQuartilesArguments: GetQuartilesArgumentsType<Item>,
): QuartilesType | undefined;
export function getQuartiles<Item>(
    input: readonly number[] | GetQuartilesArgumentsType<Item>,
): QuartilesType | undefined {
    const source = readArrayArguments<GetQuartilesArgumentsType<Item>>(input);
    const [lower, median, upper] = [25, 50, 75].map((percentile) =>
        getPercentile<Item>({ ...source, percentile }),
    );
    if (lower === undefined || median === undefined || upper === undefined) {
        return undefined;
    }

    return { lower, median, upper, interquartileRange: upper - lower };
}
