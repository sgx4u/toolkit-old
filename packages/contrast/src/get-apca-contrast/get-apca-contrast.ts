import type { ColorPairType, RgbColorType } from "../types/color.type.js";
import { readVisiblePair } from "../utils/contrast-ratio.util.js";

/** APCA 0.0.98G-4g sRGB screen-luminance coefficients. */
const redCoefficient = 0.2126729;
const greenCoefficient = 0.7151522;
const blueCoefficient = 0.072175;

/** Simple 2.4 exponent that turns an sRGB channel into screen luminance. */
const screenExponent = 2.4;

/** Soft-clamp threshold and exponent for near-black screen luminance. */
const blackThreshold = 0.022;
const blackClamp = 1.414;

/** Perceptual exponents for dark text on a light background. */
const normalBackgroundExponent = 0.56;
const normalTextExponent = 0.57;

/** Perceptual exponents for light text on a dark background. */
const reverseBackgroundExponent = 0.65;
const reverseTextExponent = 0.62;

/** Scale, offset and low-contrast clip of the signed Lc result. */
const contrastScale = 1.14;
const contrastOffset = 0.027;
const lowClip = 0.1;
const minimumDeltaY = 0.0005;

/**
 * Returns the APCA lightness contrast (Lc) of a text color on a background.
 *
 * The result is signed as APCA defines it: positive for dark text on a light
 * background, negative for light text on a dark background, and about `-108`
 * to `106`. It is not rounded. The order of the two colors matters, so
 * swapping them changes the sign and usually the magnitude. APCA is a
 * candidate method: it is not part of WCAG 2.2 and it is not a conformance
 * test. A see-through foreground is first blended over the background, as for
 * the WCAG 2.2 ratio. The result is `undefined` when a string is not a color
 * or when the background is not fully opaque. The input is not changed.
 *
 * @example
 * getApcaContrast({ foreground: "#888", background: "#fff" }) // 63.05...
 * getApcaContrast({ foreground: "#fff", background: "#888" }) // -68.54...
 * getApcaContrast({ foreground: "black", background: "white" }) // 106.04...
 * getApcaContrast({ foreground: "red", background: "#ffffff80" }) // undefined
 * @see {@link parseColor} Reads a color string into channels.
 * @see {@link getContrastRatio} Gives the WCAG 2.2 contrast ratio of the same pair.
 * @see {@link getContrastGrid} Lists the WCAG 2.2 contrast of every pair in two lists.
 * @see {@link meetsApcaContrast} Checks the absolute Lc against a Bronze Simple level.
 */
export function getApcaContrast(colors: ColorPairType): number | undefined {
    const visible = readVisiblePair(colors);

    return (
        visible && apcaLightnessContrast(visible.foreground, visible.background)
    );
}

/** Returns the signed APCA Lc of two opaque colors, not rounded. */
function apcaLightnessContrast(
    text: RgbColorType,
    background: RgbColorType,
): number {
    const textLuminance = softClampBlack(apcaScreenLuminance(text));
    const backgroundLuminance = softClampBlack(apcaScreenLuminance(background));
    if (Math.abs(backgroundLuminance - textLuminance) < minimumDeltaY) {
        return 0;
    }

    const sapc =
        backgroundLuminance > textLuminance
            ? (backgroundLuminance ** normalBackgroundExponent -
                  textLuminance ** normalTextExponent) *
              contrastScale
            : (backgroundLuminance ** reverseBackgroundExponent -
                  textLuminance ** reverseTextExponent) *
              contrastScale;
    if (Math.abs(sapc) < lowClip) return 0;

    return (sapc > 0 ? sapc - contrastOffset : sapc + contrastOffset) * 100;
}

/** Returns the APCA screen luminance of a color, from the 2.4 power curve. */
function apcaScreenLuminance(color: RgbColorType): number {
    return (
        redCoefficient * (color.red / 255) ** screenExponent +
        greenCoefficient * (color.green / 255) ** screenExponent +
        blueCoefficient * (color.blue / 255) ** screenExponent
    );
}

/** Soft-clamps a near-black screen luminance. */
function softClampBlack(luminance: number): number {
    if (luminance < blackThreshold) {
        return luminance + (blackThreshold - luminance) ** blackClamp;
    }

    return luminance;
}
