import type { GetGeometricMeanArgumentsType } from "./get-geometric-mean.type.js";
import { readArrayArguments } from "../utils/arguments.util.js";
import { readNumbers } from "../utils/numbers.util.js";

/**
 * Returns the geometric mean of the numbers in an array.
 *
 * The mean is the `n`th root of the product, computed as the exponential of
 * the mean of the logarithms so large values do not overflow. An empty array
 * has no mean and gives `undefined`, as {@link getMean} does. A negative value
 * has no real geometric mean and gives `undefined`. A zero gives `0`, the
 * limit of the mean as a value approaches zero. A one-item array gives that
 * item, and the mean always lies between the smallest and largest value. The input is not mutated.
 *
 * @returns The geometric mean, or `undefined` when there is no real mean.
 * @example
 * getGeometricMean([1, 2, 4]) // 2
 * getGeometricMean({ array: [{ n: 1 }, { n: 4 }], by: "n" }) // 2
 * getGeometricMean([]) // undefined
 * getGeometricMean([1, 0, 4]) // 0
 * getGeometricMean([-1, 2]) // undefined
 * @see {@link getMean} Returns the arithmetic mean.
 * @see {@link getHarmonicMean} Returns the harmonic mean.
 */
export function getGeometricMean(array: readonly number[]): number | undefined;
export function getGeometricMean<Item>(
    getGeometricMeanArguments: GetGeometricMeanArgumentsType<Item>,
): number | undefined;
export function getGeometricMean<Item>(
    input: readonly number[] | GetGeometricMeanArgumentsType<Item>,
): number | undefined {
    const source =
        readArrayArguments<GetGeometricMeanArgumentsType<Item>>(input);
    if (source.array.length === 0) return undefined;

    const numbers = readNumbers(source);
    let logarithmTotal = 0;
    let hasZero = false;
    let smallest = Number.POSITIVE_INFINITY;
    let largest = Number.NEGATIVE_INFINITY;
    for (const number of numbers) {
        if (number < 0) return undefined;
        if (number < smallest) smallest = number;
        if (number > largest) largest = number;
        if (number === 0) {
            hasZero = true;
            continue;
        }
        logarithmTotal += Math.log(number);
    }
    if (hasZero) return 0;

    // Rounding can put the mean just outside the values, so a one-item or
    // all-equal array would not give its item back.
    return Math.min(
        Math.max(Math.exp(logarithmTotal / numbers.length), smallest),
        largest,
    );
}
