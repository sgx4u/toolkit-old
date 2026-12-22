import type { RgbColorType } from "../types/color.type.js";
import {
    contrastRatio,
    readVisiblePair,
} from "../utils/contrast-ratio.util.js";
import {
    formatHex,
    readOklch,
    roundColor,
    searchLightness,
    type LightnessCandidateType,
} from "../utils/oklch-search.util.js";
import { wcagThreshold } from "../utils/wcag-threshold.util.js";
import type { GetNearestPassingColorArgumentsType } from "./get-nearest-passing-color.type.js";

/**
 * Returns the color nearest to a foreground whose contrast on a background
 * meets a WCAG 2.2 threshold.
 *
 * The result is a lowercase `#rrggbb`. A foreground that already passes comes
 * back as its own `#rrggbb`, after a see-through foreground is blended over
 * the background. Otherwise the result is the passing color with the smallest
 * change in OKLCH lightness, found by searching toward black and toward white.
 * The hue is kept, and the chroma is kept too, lowered only as far as the
 * color needs to stay displayable in sRGB. A neutral gray stays neutral. The
 * returned color itself, as 8-bit channels, meets the threshold. When both
 * directions pass with the same lightness change, the lighter color wins.
 *
 * The result is `undefined` when a string is not a color, when the background
 * is not fully opaque, or when neither black nor white reaches the threshold,
 * as with a mid-gray background at `AAA`. The input is not changed.
 *
 * @example
 * getNearestPassingColor({ foreground: "red", background: "white" }) // "#ee0000"
 * getNearestPassingColor({ foreground: "#c8c8c8", background: "white", level: "AAA" }) // "#595959"
 * getNearestPassingColor({ foreground: "#202020", background: "black" }) // "#757575"
 * getNearestPassingColor({ foreground: "black", background: "white" }) // "#000000"
 * getNearestPassingColor({ foreground: "#808080", background: "#808080", level: "AAA" }) // undefined
 * @see {@link parseColor} Reads a color string into channels.
 * @see {@link getRelativeLuminance} Gives the luminance of a color.
 * @see {@link getContrastRatio} Gives the contrast ratio of a pair.
 * @see {@link meetsWcagContrast} Checks a pair against a WCAG level.
 * @see {@link getWcagContrastLevel} Names the highest WCAG level a pair meets.
 * @see {@link getMostReadableColor} Chooses among colors you give it instead of changing one.
 * @see {@link createContrastScale} Builds a ramp of shades at given contrast ratios.
 */
export function getNearestPassingColor({
    foreground,
    background,
    level,
    usage,
}: GetNearestPassingColorArgumentsType): string | undefined {
    const pair = readVisiblePair({ foreground, background });
    if (!pair) return undefined;

    const threshold = wcagThreshold(level, usage);
    const passes = (color: RgbColorType): boolean =>
        contrastRatio(color, pair.background) >= threshold;

    const rounded = roundColor(pair.foreground);
    if (passes(rounded)) return formatHex(rounded);

    const origin = readOklch(pair.foreground);
    const towardBlack = searchLightness(origin, 0, passes);
    const towardWhite = searchLightness(origin, 1, passes);

    return formatHex(chooseNearer(towardBlack, towardWhite)?.color);
}

/** Picks the candidate with the smaller lightness change; the lighter one on a tie. */
function chooseNearer(
    towardBlack: LightnessCandidateType | undefined,
    towardWhite: LightnessCandidateType | undefined,
): LightnessCandidateType | undefined {
    if (!towardBlack || !towardWhite) return towardBlack ?? towardWhite;

    return towardBlack.lightnessChange < towardWhite.lightnessChange
        ? towardBlack
        : towardWhite;
}
