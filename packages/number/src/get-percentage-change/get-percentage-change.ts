import type { GetPercentageChangeArgumentsType } from "./get-percentage-change.type.js";
import {
    addDecimals,
    divideDecimals,
    multiplyDecimals,
} from "../utils/decimal.util.js";

/**
 * Returns the change from one number to another as a percentage.
 *
 * A rise is positive and a fall negative, also when `from` is below 0. A `from`
 * of 0, or a number that is not finite, gives `undefined`.
 *
 * @example
 * getPercentageChange({ from: 80, to: 100 }) // 25
 * getPercentageChange({ from: -10, to: -5 }) // 50
 * @see {@link increaseByPercentage} Applies a change.
 */
export function getPercentageChange({
    from,
    to,
}: GetPercentageChangeArgumentsType): number | undefined {
    const difference = addDecimals(to, -from);
    if (difference === undefined) return undefined;

    const scaled = multiplyDecimals(difference, 100);

    return scaled === undefined
        ? undefined
        : divideDecimals(scaled, Math.abs(from));
}
