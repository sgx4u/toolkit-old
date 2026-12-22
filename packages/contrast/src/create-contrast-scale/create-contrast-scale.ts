import type { RgbColorType } from "../types/color.type.js";
import {
    contrastRatio,
    readVisiblePair,
} from "../utils/contrast-ratio.util.js";
import { relativeLuminance } from "../utils/luminance.util.js";
import {
    formatHex,
    readOklch,
    searchLightness,
    toDisplayColor,
    type OklchType,
} from "../utils/oklch-search.util.js";
import type { CreateContrastScaleArgumentsType } from "./create-contrast-scale.type.js";

const black: RgbColorType = { red: 0, green: 0, blue: 0 };
const white: RgbColorType = { red: 255, green: 255, blue: 255 };

/** Bisections that settle the lightness whose shade is nearest the background. */
const lightnessStepCount = 24;

/**
 * Returns shades of a color that reach given WCAG 2.2 contrast ratios on a
 * background.
 *
 * Each result is a lowercase `#rrggbb`, in the order of `ratios`. The shade
 * keeps the hue of `color` and changes OKLCH lightness, lowering chroma only
 * to stay displayable in sRGB, the same way `getNearestPassingColor` searches.
 * A see-through `color` is first blended over the background. Every shade
 * moves away from the background in one direction: darker when black has at
 * least as much contrast on the background as white does, otherwise lighter.
 * The shade is the one whose contrast is at least the ratio and as close to
 * it as 8-bit channels allow, and that returned color itself meets the ratio.
 * A ratio below 1 or above 21, or a ratio that direction cannot reach, gives
 * `undefined` at that place. An unusable color or background, or a background
 * that is not fully opaque, gives `undefined` for the whole call. An empty
 * `ratios` list gives an empty list. The input is not changed.
 *
 * @returns The shades, or `undefined` when the call has no answer.
 * @example
 * createContrastScale({ color: "#336699", background: "white", ratios: [3, 4.5, 7] })
 * // ["#6499cf", "#477aae", "#285b8e"]
 * @example
 * createContrastScale({ color: "#336699", background: "black", ratios: [4.5, 7] })
 * // ["#4478ac", "#6599cf"]
 * @example
 * createContrastScale({ color: "red", background: "white", ratios: [4.5, 22] })
 * // ["#ee0000", undefined]
 * @example
 * createContrastScale({ color: "nope", background: "white", ratios: [4.5] }) // undefined
 * @see {@link getContrastRatio} Measures the contrast each shade must reach.
 * @see {@link getNearestPassingColor} Finds one nearby color that meets a WCAG level.
 * @see {@link parseColor} Reads a color string into channels.
 */
export function createContrastScale({
    color,
    background,
    ratios,
}: CreateContrastScaleArgumentsType): (string | undefined)[] | undefined {
    const pair = readVisiblePair({ foreground: color, background });
    if (!pair) return undefined;

    const hue = readOklch(pair.foreground);
    const darker =
        contrastRatio(black, pair.background) >=
        contrastRatio(white, pair.background);
    const origin = {
        ...hue,
        lightness: lightnessNearestBackground(hue, pair.background),
    };
    const endLightness = darker ? 0 : 1;
    const originShade = toDisplayColor(origin);

    return ratios.map((ratio) => {
        if (ratio < 1 || ratio > 21) return undefined;
        // The shade nearest the background is the closest when it already
        // passes, as it does for a ratio of 1; the search never tests it.
        if (contrastRatio(originShade, pair.background) >= ratio) {
            return formatHex(originShade);
        }

        const shade = searchLightness(
            origin,
            endLightness,
            (candidate) => contrastRatio(candidate, pair.background) >= ratio,
        )?.color;
        if (!shade) return undefined;
        if (contrastRatio(shade, pair.background) < ratio) return undefined;

        return formatHex(shade);
    });
}

/**
 * Returns the OKLCH lightness, at the hue and chroma of `color`, whose shade
 * is nearest the background in WCAG luminance.
 */
function lightnessNearestBackground(
    color: OklchType,
    background: RgbColorType,
): number {
    const target = relativeLuminance(background);
    let low = 0;
    let high = 1;
    for (let step = 0; step < lightnessStepCount; step += 1) {
        const middle = (low + high) / 2;
        const luminance = relativeLuminance(
            toDisplayColor({ ...color, lightness: middle }),
        );
        if (luminance < target) low = middle;
        else high = middle;
    }

    const lowLuminance = relativeLuminance(
        toDisplayColor({ ...color, lightness: low }),
    );
    const highLuminance = relativeLuminance(
        toDisplayColor({ ...color, lightness: high }),
    );

    return Math.abs(lowLuminance - target) <= Math.abs(highLuminance - target)
        ? low
        : high;
}
