import type { RgbColorType } from "../types/color.type.js";
import { mapOklabToSrgb } from "../utils/gamut.util.js";
import { fromOklch, wrapHue } from "../utils/oklch.util.js";
import { isColorCount } from "../utils/sample-gradient.util.js";
import type { CreateCategoricalPaletteArgumentsType } from "./create-categorical-palette.type.js";

/** The golden angle in degrees, which spreads any number of hues apart. */
const goldenAngle = 137.507764;

/**
 * Returns clearly different colors of equal lightness, for chart series.
 *
 * Each hue is the golden angle past the one before, so a larger palette
 * starts with the same colors as a smaller one, and a series keeps its color
 * when more are added. Equal lightness keeps one series from standing out.
 * About eight colors are easy to tell apart; past that, neighbors in hue get
 * close. Equal lightness is also hard for color-blind eyes, so check with
 * `findConfusableColors`. Every color is inside sRGB, opaque and not
 * rounded. A count of 0 gives an empty list. An unusable count, or an option
 * that is not a finite number, gives `undefined`.
 *
 * @example
 * createCategoricalPalette({ count: 3 })
 *     ?.map((color) => formatColor({ color, format: "hex" }))
 * // ["#3a93e6", "#db665a", "#00ab78"]
 * @see {@link findConfusableColors} Checks a palette for color blindness.
 * @see {@link getHarmonyColors} Gives hues related to one color.
 */
export function createCategoricalPalette({
    count,
    lightness = 0.65,
    chroma = 0.15,
    hue = 250,
}: CreateCategoricalPaletteArgumentsType):
    Required<RgbColorType>[] | undefined {
    if (!isColorCount(count) || !Number.isFinite(lightness + chroma + hue)) {
        return undefined;
    }

    return Array.from({ length: count }, (_, index) => ({
        ...mapOklabToSrgb(
            fromOklch({
                lightness,
                chroma: Math.max(chroma, 0),
                hue: wrapHue(wrapHue(hue) + index * goldenAngle),
            }),
        ),
        alpha: 1,
    }));
}
