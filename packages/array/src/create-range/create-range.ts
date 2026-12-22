import type { CreateRangeArgumentsType } from "./create-range.type.js";
import { numberError } from "../utils/number.util.js";
import { assertResultCount } from "../utils/result-limit.util.js";

/**
 * Builds a range of numbers from `start` by `step`.
 *
 * `createRange(end)` is the same as `createRange({ end })`. A value is the
 * decimal it was meant to be: the function counts the steps and builds every
 * value from whole numbers at the decimal scale of `start`, `end` and `step`,
 * so `createRange({ start: 0, end: 1, step: 0.1 })` holds `0.3`, not
 * `0.30000000000000004`, and an inclusive `end` that a step lands on is part of
 * the range. `end` is not part of the range when no step lands on it. A step
 * with more digits than a number can scale exactly, such as `1 / 3`, is added
 * as it is, and still counts as landing on `end` when it misses it only by
 * rounding error.
 *
 * A `step` that points away from `end` gives `[]`. When `start` equals `end`,
 * the result is `[]`, or `[start]` when `inclusive` is `true`.
 *
 * @throws {@link RangeError} When `step` is `0`, or when the range would hold more than 1,000,000 values. The last case throws before any value is built.
 * @decision Values are built from whole numbers at the decimal scale of the inputs, so `0.1 * 3` gives `0.3`; with a step far below the spacing of adjacent numbers, values can repeat.
 * @example
 * createRange(3) // [0, 1, 2]
 * createRange({ start: 5, end: 1, step: -2 }) // [5, 3]
 * createRange({ start: 0, end: 0.3, step: 0.1, inclusive: true }) // [0, 0.1, 0.2, 0.3]
 * @see {@link getConsecutiveRanges} Groups numbers into runs of consecutive integers.
 */
export function createRange(end: number): number[];
export function createRange(
    createRangeArguments: CreateRangeArgumentsType,
): number[];
export function createRange(
    input: number | CreateRangeArgumentsType,
): number[] {
    const {
        start = 0,
        end,
        step = 1,
        inclusive = false,
    }: CreateRangeArgumentsType = typeof input === "number"
        ? { end: input }
        : input;
    const functionName = "createRange";
    if (step === 0) {
        throw numberError(
            { functionName, name: "step", value: step },
            "a non-zero number",
        );
    }

    const { isExact, scale, scaledStart, scaledEnd, scaledStep } =
        scaleToWholeNumbers({ start, end, step });
    const quotient = (scaledEnd - scaledStart) / scaledStep;
    const steps = roundNearInteger({
        steps: quotient,
        // Exact whole numbers leave only the rounding of the step itself.
        tolerance:
            4 *
            Number.EPSILON *
            (isExact
                ? Math.abs(quotient)
                : Math.max(Math.abs(start), Math.abs(end)) / Math.abs(step)),
    });
    if (steps < 0) return [];

    const count = inclusive ? Math.floor(steps) + 1 : Math.ceil(steps);
    assertResultCount({ functionName, count });

    return Array.from({ length: count }, (_, index) =>
        index === steps ? end : (scaledStart + index * scaledStep) / scale,
    );
}

/**
 * Turns the inputs into whole numbers at their decimal scale, so the count of
 * steps and every value are exact.
 *
 * A step such as `1 / 3` has so many digits that the whole numbers would be
 * too large to be exact. The inputs then stay as they are, with a scale of 1.
 */
function scaleToWholeNumbers({
    start,
    end,
    step,
}: Required<Omit<CreateRangeArgumentsType, "inclusive">>): {
    isExact: boolean;
    scale: number;
    scaledStart: number;
    scaledEnd: number;
    scaledStep: number;
} {
    const scale = getDecimalScale([start, end, step]);
    const [scaledStart, scaledEnd, scaledStep] = [start, end, step].map(
        (value) => Math.round(value * scale),
    ) as [number, number, number];

    return [scaledStart, scaledEnd, scaledStep].every(Number.isSafeInteger)
        ? { isExact: true, scale, scaledStart, scaledEnd, scaledStep }
        : {
              isExact: false,
              scale: 1,
              scaledStart: start,
              scaledEnd: end,
              scaledStep: step,
          };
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

/**
 * Rounds a count of steps that misses a whole number only by rounding error.
 * `0.7 / (0.7 / 3)` can be `3.0000000000000004`, which would add a value to the
 * range.
 */
function roundNearInteger({
    steps,
    tolerance,
}: {
    steps: number;
    tolerance: number;
}): number {
    const rounded = Math.round(steps);

    return Math.abs(steps - rounded) <= tolerance ? rounded : steps;
}

/** Counts the digits after the decimal point in the text of a number. */
function countDecimalPlaces(value: number): number {
    // `String(1e-7)` is "1e-7" and `String(1.5e-7)` is "1.5e-7".
    const [digits, exponent] = String(value).split("e") as [string, string?];
    const fractionLength = digits.split(".")[1]?.length ?? 0;

    return Math.max(0, fractionLength - Number(exponent ?? 0));
}
