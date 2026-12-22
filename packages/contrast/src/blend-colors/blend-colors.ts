import type { ColorPairType, RgbColorType } from "../types/color.type.js";
import { readVisiblePair } from "../utils/contrast-ratio.util.js";

/**
 * Returns the solid color that a see-through color shows as over a background.
 *
 * Each channel is mixed in sRGB by the alpha of the foreground, as a browser
 * paints it, and is not rounded. The result is a color object with an alpha
 * of 1, and every function of the package takes it as a color, so a
 * see-through surface can be measured as the background of a text. For
 * several layers, blend the lowest one first and pass each result as the next
 * background. A string that is not a color, or a background that is not fully
 * opaque, gives `undefined`. The input is not changed.
 *
 * @example
 * blendColors({ foreground: "rgb(0 0 0 / 50%)", background: "white" })
 * // { red: 127.5, green: 127.5, blue: 127.5, alpha: 1 }
 * @example
 * const card = blendColors({ foreground: "#ffffff1a", background: "#111827" });
 * card && getContrastRatio({ foreground: "#9ca3af", background: card }) // 5.24...
 * @see {@link getContrastRatio} Blends a see-through foreground by itself.
 * @see {@link parseColor} Reads a color string into channels.
 */
export function blendColors(
    pair: ColorPairType,
): Required<RgbColorType> | undefined {
    const visible = readVisiblePair(pair);

    return visible && { ...visible.foreground, alpha: 1 };
}
