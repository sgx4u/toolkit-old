import type { ColorInputType, RgbColorType } from "../types/color.type.js";
import { ciede2000 } from "./ciede2000.util.js";
import { srgbToLab } from "./lab.util.js";
import { readColor } from "./read-color.util.js";

/**
 * Returns the CIEDE2000 difference of two color arguments, or `undefined`
 * when a string is not a color. Alpha plays no part.
 */
export function readColorDifference(
    first: ColorInputType,
    second: ColorInputType,
): number | undefined {
    const firstChannels = readColor(first);
    const secondChannels = readColor(second);
    if (!firstChannels || !secondChannels) return undefined;

    return colorDifference(firstChannels, secondChannels);
}

/** Returns the CIEDE2000 difference of two sRGB colors under D65. */
export function colorDifference(
    first: RgbColorType,
    second: RgbColorType,
): number {
    return ciede2000(srgbToLab(first), srgbToLab(second));
}
