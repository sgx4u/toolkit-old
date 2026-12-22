import { blendColors } from "@sgx4u/color-toolkit";
import type { RgbColorType } from "@sgx4u/color-toolkit";
import type { ColorPairType } from "../types/color.type.js";
import { relativeLuminance } from "./luminance.util.js";
import { readColor } from "./read-color.util.js";

/** A pair of colors read into channels: an opaque background, and the foreground as it shows over it. */
export type VisiblePairType = {
    foreground: RgbColorType;
    background: RgbColorType;
};

/**
 * Returns the WCAG 2.2 contrast ratio of a pair of color arguments, or
 * `undefined` when the pair has no answer.
 */
export function readContrastRatio(pair: ColorPairType): number | undefined {
    const visible = readVisiblePair(pair);

    return visible && contrastRatio(visible.foreground, visible.background);
}

/**
 * Reads a pair of color arguments, with a see-through foreground blended over
 * the background. Returns `undefined` when a string is not a color or the
 * background is not fully opaque.
 */
export function readVisiblePair(
    pair: ColorPairType,
): VisiblePairType | undefined {
    const background = readColor(pair.background);
    const foreground = blendColors(pair);
    if (!foreground || !background) return undefined;

    return { foreground, background };
}

/** Returns the WCAG 2.2 contrast ratio of two opaque colors, from 1 to 21 and not rounded. */
export function contrastRatio(
    first: RgbColorType,
    second: RgbColorType,
): number {
    const firstLuminance = relativeLuminance(first);
    const secondLuminance = relativeLuminance(second);

    return (
        (Math.max(firstLuminance, secondLuminance) + 0.05) /
        (Math.min(firstLuminance, secondLuminance) + 0.05)
    );
}
