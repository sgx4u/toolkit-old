import type { ColorInputType, RgbColorType } from "../types/color.type.js";
import { blendOver, contrastRatio } from "../utils/contrast-ratio.util.js";
import { readColor } from "../utils/read-color.util.js";
import { wcagRating } from "../utils/wcag-threshold.util.js";
import type {
    ContrastGridPairType,
    GetContrastGridArgumentsType,
} from "./get-contrast-grid.type.js";

/** A color as it was passed, and the channels `readColor` read from it. */
type ParsedColorType = {
    input: ColorInputType;
    channels: Required<RgbColorType>;
};

/**
 * Lists the WCAG 2.2 contrast of every foreground on every background.
 *
 * The result is a flat list, one row per ordered pair, easy to render as a
 * table. Each row holds the two colors as they were passed, the contrast
 * ratio and the strongest WCAG 2.2 level that ratio meets for `usage`. Rows
 * follow the backgrounds in the order given, and for each background the
 * foregrounds in the order given. A color on itself is included. Each color
 * is read once. An empty list on either side gives an empty result. The
 * result is `undefined` when any string is not a color, and when any
 * background is not fully opaque. The input is not changed.
 *
 * @returns The pairs, or `undefined` when the grid has no answer.
 * @example
 * getContrastGrid({ foregrounds: ["black", "white"], backgrounds: ["white"] })
 * // [{ foreground: "black", background: "white", ratio: 21, level: "AAA" }, ...]
 * @example
 * getContrastGrid({
 *     foregrounds: ["#767676"],
 *     backgrounds: ["#ffffff"],
 *     usage: "large-text",
 * })
 * // [{ foreground: "#767676", background: "#ffffff", ratio: 4.54..., level: "AAA" }]
 * @example
 * getContrastGrid({ foregrounds: ["nope"], backgrounds: ["white"] }) // undefined
 * @see {@link getContrastRatio} Gives the ratio of one pair.
 * @see {@link getWcagContrastLevel} Names the highest WCAG level one pair meets.
 * @see {@link meetsWcagContrast} Checks one pair against a WCAG level.
 * @see {@link getApcaContrast} Gives the APCA lightness contrast of one pair.
 * @see {@link findConfusableColors} Lists palette pairs that a vision type confuses.
 */
export function getContrastGrid({
    foregrounds,
    backgrounds,
    usage,
}: GetContrastGridArgumentsType): ContrastGridPairType[] | undefined {
    const parsedForegrounds = readColors(foregrounds);
    const parsedBackgrounds = readColors(backgrounds);
    if (!parsedForegrounds || !parsedBackgrounds) return undefined;
    if (parsedBackgrounds.some(({ channels }) => channels.alpha < 1)) {
        return undefined;
    }

    const pairs: ContrastGridPairType[] = [];
    for (const background of parsedBackgrounds) {
        for (const foreground of parsedForegrounds) {
            const visible = blendOver(foreground.channels, background.channels);
            const ratio = contrastRatio(visible, background.channels);
            pairs.push({
                foreground: foreground.input,
                background: background.input,
                ratio,
                level: wcagRating(ratio, usage),
            });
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
