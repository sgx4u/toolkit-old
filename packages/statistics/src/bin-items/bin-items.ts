import type {
    BinItemsArgumentsType,
    HistogramBinType,
} from "./bin-items.type.js";
import { assertPositiveInteger, numberError } from "../utils/number.util.js";
import { readNumbers } from "../utils/numbers.util.js";

/** The most bins one call builds. */
const maximumBinCount = 1_000_000;

/**
 * Builds a histogram of the numbers in an array.
 *
 * Set exactly one of `binCount` and `binWidth`. Every bin except the last holds
 * `start <= value < end`, and the last also holds a value equal to `end`. Each
 * value inside `[start, end]` is in exactly one bin. Each bin's `items` is a
 * new array in array order, and the input is not mutated.
 *
 * Edges are the decimals they were meant to be: a bin of width `0.1` ends at
 * `0.3`, not `0.30000000000000004`. They are computed from whole numbers at the
 * decimal scale of `start`, `end` and `binWidth`. The first edge is exactly
 * `start`, or the smallest value when it is left out. With `binCount`, the last
 * edge is exactly `end`, or the largest value. A range widened as below is the
 * exception.
 *
 * With `binWidth`, the number of bins is `Math.ceil(span / binWidth)`, at least
 * 1, and the last bin can reach past `end` so that every bin has that width.
 * When all values are equal, `binWidth` gives one bin of that width.
 * `binCount` splits a range of width 1 around the value, from `value - 0.5` to
 * `value + 0.5`. When `start` or `end` is given and the range has no width, the
 * range of width 1 goes up from `start`, or else down from `end`.
 *
 * @returns The bins, or `undefined` for an empty array.
 * @throws {@link RangeError} When `binCount` is not a positive integer, when `binWidth` is not a positive number, when `start` or `end` is not finite, when a bin would have no width because the numbers are too large or too close together, when the array is not empty and `end` is below `start` (or below the smallest value when `start` is left out), when `start` is above the largest value and `end` is left out, or when the bins would number more than 1,000,000. The last case throws before any bin is built.
 * @decision A value above `end` or below `start` falls in no bin.
 * @example
 * binItems({ array: [1, 2, 3, 4, 5], binCount: 2 })
 * // [{ start: 1, end: 3, count: 2, items: [1, 2] }, { start: 3, end: 5, count: 3, items: [3, 4, 5] }]
 * binItems({ array: [0, 0.1, 0.2, 0.3], binWidth: 0.1 })
 * // [{ start: 0, end: 0.1, count: 1, items: [0] }, { start: 0.1, end: 0.2, count: 1, items: [0.1] }, { start: 0.2, end: 0.3, count: 2, items: [0.2, 0.3] }]
 * binItems({ array: [5, 5], binCount: 1 }) // [{ start: 4.5, end: 5.5, count: 2, items: [5, 5] }]
 * @see {@link downsampleSeries} Keeps the points that draw a series.
 */
export function binItems<Item = number>(
    binItemsArguments: BinItemsArgumentsType<Item>,
): HistogramBinType<Item>[] | undefined {
    const { array, binCount, binWidth, start, end } = binItemsArguments;
    const functionName = "binItems";
    if (binCount !== undefined) {
        assertPositiveInteger({
            functionName,
            name: "binCount",
            value: binCount,
        });
    } else if (!(binWidth > 0)) {
        throw numberError(
            { functionName, name: "binWidth", value: binWidth },
            "a positive number",
        );
    }

    for (const [name, value] of Object.entries({ start, end })) {
        if (value !== undefined && !Number.isFinite(value)) {
            throw numberError({ functionName, name, value }, "a finite number");
        }
    }

    if (array.length === 0) return undefined;

    const values = readNumbers<Item>(binItemsArguments);
    const rangeStart = start ?? values.reduce((a, b) => Math.min(a, b));
    const rangeEnd = end ?? values.reduce((a, b) => Math.max(a, b));
    if (rangeEnd < rangeStart) {
        throw numberError(
            { functionName, name: "end", value: rangeEnd },
            `at least start ${rangeStart}`,
        );
    }

    const bins = createBins<Item>({
        start: rangeStart,
        end: rangeEnd,
        binCount,
        binWidth,
        hasStart: start !== undefined,
        hasEnd: end !== undefined,
    });
    // Far from 0, numbers are further apart than a narrow bin is wide.
    if (bins.some((bin) => bin.end <= bin.start)) {
        throw numberError(
            binCount !== undefined
                ? { functionName, name: "binCount", value: binCount }
                : { functionName, name: "binWidth", value: binWidth },
            "a size that leaves every bin wider than 0",
        );
    }
    values.forEach((value, index) => {
        if (value < rangeStart || value > rangeEnd) return;

        const bin = bins[findBinIndex(bins, value)] as HistogramBinType<Item>;
        bin.items.push(array[index] as Item);
        bin.count += 1;
    });

    return bins;
}

/**
 * Builds the empty bins. Each edge is one division of whole numbers at the
 * decimal scale of the inputs, so it is the decimal it was meant to be.
 */
function createBins<Item>({
    start,
    end,
    binCount,
    binWidth,
    hasStart,
    hasEnd,
}: {
    start: number;
    end: number;
    binCount: number | undefined;
    binWidth: number | undefined;
    hasStart: boolean;
    hasEnd: boolean;
}): HistogramBinType<Item>[] {
    // A range with no width is widened to 1 for `binCount`: around the value,
    // or away from the edge the caller gave.
    const isFlat = binWidth === undefined && start === end;
    let offset = 0;
    if (isFlat && !hasStart) offset = hasEnd ? -1 : -0.5;
    const scale = getDecimalScale([start, end, binWidth ?? 0, offset]);
    const scaledStart = toScaled(start, scale) + toScaled(offset, scale);
    const scaledSpan = isFlat ? scale : toScaled(end, scale) - scaledStart;

    // An edge is (scaledStart * divisor + scaledStep * index) / (scale * divisor).
    let count: number;
    let scaledStep: number;
    let divisor = 1;
    if (binWidth !== undefined) {
        scaledStep = toScaled(binWidth, scale);
        count = Math.max(1, Math.ceil(scaledSpan / scaledStep));
    } else {
        count = binCount as number;
        scaledStep = scaledSpan;
        divisor = count;
    }

    // A negated `<=`, so a `NaN` count throws instead of passing.
    if (!(count <= maximumBinCount)) {
        throw new RangeError(
            `binItems: the call would create more than ${maximumBinCount} items`,
        );
    }

    const edgeAt = (index: number): number =>
        (scaledStart * divisor + scaledStep * index) / (scale * divisor);

    const bins = Array.from(
        { length: count },
        (_, index): HistogramBinType<Item> => ({
            start: edgeAt(index),
            end: edgeAt(index + 1),
            count: 0,
            items: [],
        }),
    );

    // The division can miss an outer edge by a rounding step, which would leave
    // the smallest or largest value outside its bin. A widened range keeps the
    // edges it was widened to.
    const first = bins[0] as HistogramBinType<Item>;
    const last = bins[count - 1] as HistogramBinType<Item>;
    if (!isFlat || hasStart) first.start = start;
    if (binWidth !== undefined) last.end = Math.max(last.end, end);
    else if (!isFlat || (hasEnd && !hasStart)) last.end = end;

    return bins;
}

/** Finds the last bin that starts at or below `value`. */
function findBinIndex(
    bins: readonly HistogramBinType<unknown>[],
    value: number,
): number {
    let low = 0;
    let high = bins.length - 1;
    while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if ((bins[middle] as HistogramBinType<unknown>).start <= value) {
            low = middle;
        } else {
            high = middle - 1;
        }
    }

    return low;
}

/**
 * The power of ten that turns every value into a whole number, read from the
 * decimal text of each value. `0.1` and `2.25` give `100`.
 *
 * Arithmetic on the scaled whole numbers is exact, so a result divided by the
 * scale is the decimal the caller meant, such as `0.3`, not
 * `0.30000000000000004`.
 */
function getDecimalScale(values: readonly number[]): number {
    let places = 0;
    for (const value of values) {
        places = Math.max(places, countDecimalPlaces(value));
    }

    return 10 ** places;
}

/** Turns a value into the whole number it stands for at `scale`. */
function toScaled(value: number, scale: number): number {
    return Math.round(value * scale);
}

/** Counts the digits after the decimal point in the text of a number. */
function countDecimalPlaces(value: number): number {
    // `String(1e-7)` is "1e-7" and `String(1.5e-7)` is "1.5e-7".
    const [digits, exponent] = String(value).split("e") as [string, string?];
    const fractionLength = digits.split(".")[1]?.length ?? 0;

    return Math.max(0, fractionLength - Number(exponent ?? 0));
}
