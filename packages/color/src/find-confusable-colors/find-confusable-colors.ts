import type { ColorInputType, RgbColorType } from "../types/color.type.js";
import { simulateBlindness } from "../utils/color-blindness.util.js";
import { colorDifference } from "../utils/color-difference.util.js";
import { readColor } from "../utils/read-color.util.js";
import type {
    ConfusableColorPairType,
    FindConfusableColorsArgumentsType,
    PaletteVisionType,
} from "./find-confusable-colors.type.js";

const defaultVisions: readonly PaletteVisionType[] = [
    "normal",
    "protanopia",
    "deuteranopia",
    "tritanopia",
    "achromatopsia",
];

/** A color as it was passed, and the channels `readColor` read from it. */
type ParsedColorType = {
    input: ColorInputType;
    channels: Required<RgbColorType>;
};

/**
 * Lists the pairs of a palette whose CIEDE2000 difference is under a
 * threshold, for normal vision and for simulated color blindness.
 *
 * Each unordered pair is compared once. A pair is listed when its
 * difference is strictly under `threshold`. Rows follow the vision types in
 * the order given, and for each type the pairs in index order, the lower
 * index first. The result is `undefined` when any string is not a color, or
 * when `threshold` is `NaN`. An
 * empty palette, or a palette of one color, gives an empty list. Alpha
 * plays no part, as for `getColorDifference`. The input is not changed.
 *
 * Every pair is compared, so a palette of n colors costs n(n − 1)/2
 * comparisons per vision type.
 *
 * @returns The confusable pairs, or `undefined` when a color cannot be read or
 * `threshold` is `NaN`.
 * @example
 * findConfusableColors({ colors: ["#ff0000", "#fe0000", "#0000ff"] })
 * // the two reds, for each vision type that still sees them as close
 * @example
 * findConfusableColors({
 *     colors: ["red", "green"],
 *     visions: ["deuteranopia"],
 *     threshold: 20,
 * })
 * @see {@link getColorDifference} Gives the CIEDE2000 difference of one pair.
 * @see {@link simulateColorBlindness} Gives one color as a vision type sees it.
 * @see {@link createCategoricalPalette} Makes a palette for chart series.
 */
export function findConfusableColors({
    colors,
    threshold = 10,
    visions = defaultVisions,
}: FindConfusableColorsArgumentsType): ConfusableColorPairType[] | undefined {
    const parsed = readColors(colors);
    if (!parsed || Number.isNaN(threshold)) return undefined;

    const pairs: ConfusableColorPairType[] = [];
    for (const vision of visions) {
        const seen = parsed.map((color) => ({
            input: color.input,
            channels:
                vision === "normal"
                    ? color.channels
                    : simulateBlindness(color.channels, vision, 1),
        }));
        for (let firstIndex = 0; firstIndex < seen.length; firstIndex += 1) {
            for (
                let secondIndex = firstIndex + 1;
                secondIndex < seen.length;
                secondIndex += 1
            ) {
                const first = seen[firstIndex]!;
                const second = seen[secondIndex]!;
                const difference = colorDifference(
                    first.channels,
                    second.channels,
                );
                if (difference < threshold) {
                    pairs.push({
                        first: first.input,
                        second: second.input,
                        firstIndex,
                        secondIndex,
                        vision,
                        difference,
                    });
                }
            }
        }
    }

    return pairs;
}

/** Reads every color in a list once, or `undefined` when a string is not a color. */
function readColors(
    colors: readonly ColorInputType[],
): ParsedColorType[] | undefined {
    const parsed: ParsedColorType[] = [];
    for (const input of colors) {
        const channels = readColor(input);
        if (!channels) return undefined;
        parsed.push({ input, channels });
    }

    return parsed;
}
