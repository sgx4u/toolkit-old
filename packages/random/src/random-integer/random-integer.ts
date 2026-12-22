import type { RandomIntegerArgumentsType } from "./random-integer.type.js";
import { countIntegers } from "../utils/span.util.js";

/**
 * Returns a random integer from `lower` to `upper`, both included.
 *
 * Every integer of the range is equally likely. Bounds that are not safe
 * integers, or a `lower` above `upper`, give `undefined`. `Math.random` is not
 * for secrets: pass {@link getSecureRandom} for those.
 *
 * @example
 * randomInteger({ lower: 1, upper: 6, random: () => 0 }) // 1
 * randomInteger({ lower: 1, upper: 6, random: () => 0.99 }) // 6
 * randomInteger({ lower: 6, upper: 1 }) // undefined
 * @see {@link randomNumber} Returns a fraction.
 * @see {@link createUniqueRandomInteger} Draws without repeats.
 */
export function randomInteger({
    lower,
    upper,
    random = Math.random,
}: RandomIntegerArgumentsType): number | undefined {
    const span = countIntegers(lower, upper);

    return span === undefined ? undefined : lower + Math.floor(random() * span);
}
