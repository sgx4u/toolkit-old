import type { WrapNumberArgumentsType } from "./wrap-number.type.js";
import { toFinite } from "../utils/interpolation.util.js";

/**
 * Wraps a number around a range, as an angle wraps around 360.
 *
 * The result is at least `lower` and below `upper`, so it is also the modulo
 * that is never negative. A number that is not finite, or a `lower` that is not
 * below `upper`, gives `undefined`.
 *
 * @example
 * wrapNumber({ value: 370, lower: 0, upper: 360 }) // 10
 * wrapNumber({ value: -1, lower: 0, upper: 5 }) // 4
 * @see {@link clamp} Stops at the bounds instead.
 */
export function wrapNumber({
    value,
    lower,
    upper,
}: WrapNumberArgumentsType): number | undefined {
    if (!(lower < upper)) return undefined;
    if (value >= lower && value < upper) return value;

    const width = upper - lower;
    const offset = (value - lower) % width;

    return toFinite(lower + (offset < 0 ? offset + width : offset));
}
