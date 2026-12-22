import type { RandomNumberArgumentsType } from "./random-number.type.js";

/**
 * Returns a random number from `lower` up to `upper`.
 *
 * The numbers are spread evenly, and equal bounds give that number. Bounds that
 * are not finite or too far apart, or a `lower` above `upper`, give
 * `undefined`.
 *
 * @example
 * randomNumber({ lower: 10, upper: 20, random: () => 0.25 }) // 12.5
 * randomNumber({ lower: 2, upper: 1 }) // undefined
 * @see {@link randomInteger} Returns a whole number.
 */
export function randomNumber({
    lower,
    upper,
    random = Math.random,
}: RandomNumberArgumentsType): number | undefined {
    const width = upper - lower;
    if (!(width >= 0 && width < Infinity)) return undefined;

    return lower + random() * width;
}
