import type { AllocateByWeightsArgumentsType } from "./allocate-by-weights.type.js";
import { numberError } from "../utils/number.util.js";

type BinaryType = {
    mantissa: bigint;
    exponent: number;
};

type RemainderType = {
    index: number;
    remainder: bigint;
};

/**
 * Splits an integer total into integers, one per weight, that add up to the
 * total exactly.
 *
 * Each part starts at the floor of its exact share `total * weight / sum`, and
 * the units left over go one each to the parts with the largest fractional
 * remainder, the earliest index first on a tie. That is the largest-remainder
 * (Hamilton) method, used to split cents across invoice lines, seats across
 * groups, or percentages so they total 100. A negative `total` is split as its
 * absolute value and each part is negated. A weight of 0 gets 0. Empty
 * `weights` with `total` 0 gives `[]`. The shares are computed from the exact
 * IEEE values of the weights, so floating-point error cannot make the parts
 * miss the total. The result is a new array and `weights` is not mutated.
 *
 * @returns One integer per weight, in the same order, adding up to `total`.
 * @throws {@link RangeError} When `total` is not a safe integer, when a weight
 * is negative or not finite, when `weights` is empty and `total` is not 0, or
 * when every weight is 0 and `total` is not 0.
 * @example
 * allocateByWeights({ total: 100, weights: [1, 1, 1] }) // [34, 33, 33]
 * allocateByWeights({ total: 5, weights: [1, 2, 3] }) // [1, 2, 2]
 * allocateByWeights({ total: -5, weights: [1, 1, 1] }) // [-2, -2, -1]
 * allocateByWeights({ total: 0, weights: [] }) // []
 * @see {@link distributeItems} Deals items into groups by weight.
 * @see {@link getWeightedMean} Averages values with a weight per item.
 * @see {@link sampleWeighted} Draws items with probability proportional to weight.
 */
export function allocateByWeights({
    total,
    weights,
}: AllocateByWeightsArgumentsType): number[] {
    if (!Number.isSafeInteger(total)) {
        throw numberError(
            {
                functionName: "allocateByWeights",
                name: "total",
                value: total,
            },
            "a safe integer",
        );
    }
    if (weights.length === 0) {
        if (total === 0) return [];

        throw new RangeError(
            `allocateByWeights: weights must hold at least one weight when total is not 0, received ${weights.length} weights`,
        );
    }

    const binaries = weights.map((weight) => {
        if (!(weight >= 0 && weight < Infinity)) {
            throw new RangeError(
                `allocateByWeights: each weight must be a finite number of at least 0, received ${weight}`,
            );
        }

        return readBinary(weight);
    });
    let lowestExponent = Infinity;
    for (const { mantissa, exponent } of binaries) {
        if (mantissa !== 0n && exponent < lowestExponent) {
            lowestExponent = exponent;
        }
    }
    if (lowestExponent === Infinity) {
        if (total === 0) return weights.map(() => 0);

        throw new RangeError(
            `allocateByWeights: the weights must add up to a number above 0 when total is not 0, received 0`,
        );
    }

    const scaled = binaries.map(({ mantissa, exponent }) =>
        mantissa === 0n ? 0n : mantissa << BigInt(exponent - lowestExponent),
    );
    const weightTotal = scaled.reduce((sum, weight) => sum + weight, 0n);
    const sign = total < 0 ? -1 : 1;
    const absoluteTotal = BigInt(Math.abs(total));
    const parts = Array.from({ length: weights.length }, () => 0);
    const remainders: RemainderType[] = [];
    let allocated = 0n;
    for (const [index, weight] of scaled.entries()) {
        const share = absoluteTotal * weight;
        const whole = share / weightTotal;
        parts[index] = Number(whole);
        allocated += whole;
        remainders.push({ index, remainder: share % weightTotal });
    }

    remainders.sort(compareRemainders);
    const leftover = Number(absoluteTotal - allocated);
    for (let offset = 0; offset < leftover; offset += 1) {
        const winner = remainders[offset] as RemainderType;
        parts[winner.index] = (parts[winner.index] as number) + 1;
    }

    return sign === 1 ? parts : parts.map((part) => -part);
}

/** A finite non-negative IEEE-754 number as `mantissa * 2 ** exponent`. */
function readBinary(value: number): BinaryType {
    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, value);
    const bits = view.getBigUint64(0);
    const exponentBits = Number((bits >> 52n) & 0x7ffn);
    const fraction = bits & 0xfffffffffffffn;
    if (exponentBits === 0) return { mantissa: fraction, exponent: -1074 };

    return { mantissa: fraction | (1n << 52n), exponent: exponentBits - 1075 };
}

/** Largest remainder first, then the earliest index. */
function compareRemainders(left: RemainderType, right: RemainderType): number {
    if (left.remainder !== right.remainder) {
        return left.remainder > right.remainder ? -1 : 1;
    }

    return left.index - right.index;
}
