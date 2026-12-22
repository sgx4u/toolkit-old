import type { ColorInputType } from "../types/color.type.js";
import { isOklabInGamut } from "../utils/gamut.util.js";
import { readOklabColor } from "../utils/read-oklab.util.js";

/**
 * Tells whether a color can be shown in sRGB.
 *
 * Every hex, `rgb()`, `hsl()` and named color can. An `oklch()` or `oklab()`
 * color may not. A difference too small to change an 8-bit color, such as
 * the rounding of a written `oklch()`, counts as inside. A channel of a color
 * object outside 0 to 255 by more than that is outside. Alpha plays no part. A string that is
 * not a color gives `undefined`.
 *
 * @example
 * isInGamut("#ff0000") // true
 * isInGamut("oklch(0.7 0.4 150)") // false
 * isInGamut("nope") // undefined
 * @see {@link clampToGamut} Brings a color inside.
 */
export function isInGamut(color: ColorInputType): boolean | undefined {
    const source = readOklabColor(color);

    return source && isOklabInGamut(source);
}
