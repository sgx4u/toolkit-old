import type { RgbColorType } from "../types/color.type.js";
import type {
    ColorSpaceType,
    ColorSpaceValuesType,
} from "../types/color-space.type.js";
import { fromColorSpace, toColorSpace } from "../utils/color-space.util.js";
import { mapOklabToSrgb } from "../utils/gamut.util.js";
import { wrapHue } from "../utils/oklch.util.js";
import { readOklabColor, toSrgbChannels } from "../utils/read-oklab.util.js";
import type { SetColorChannelArgumentsType } from "./set-color-channel.type.js";

/** The range of each channel that has one, by space and channel name. */
const channelRanges: Record<
    ColorSpaceType,
    Record<string, readonly [number, number]>
> = {
    rgb: { red: [0, 255], green: [0, 255], blue: [0, 255] },
    hsl: { saturation: [0, 100], lightness: [0, 100] },
    hsv: { saturation: [0, 100], value: [0, 100] },
    oklab: { lightness: [0, 1] },
    oklch: { lightness: [0, 1], chroma: [0, Number.MAX_VALUE] },
};

/**
 * Returns a color with one channel of a color space set to a value.
 *
 * The result is inside sRGB: when the changed color is not, its chroma is
 * lowered as `clampToGamut` does. A gray has hue 0, so giving a gray chroma
 * or saturation tints it red in `hsl` and `hsv`, and pink in `oklch`. Alpha
 * is kept unless it is the channel. Channels are not rounded. A string that
 * is not a color, or a value that is not a finite number, gives `undefined`.
 * The input is not changed.
 *
 * @example
 * formatColor({
 *     color: setColorChannel({ color: "#336699", space: "hsl", channel: "lightness", value: 80 })!,
 *     format: "hex",
 * }) // "#b3cce5"
 * @example
 * setColorChannel({ color: "red", space: "rgb", channel: "alpha", value: 0.5 })
 * // red with an alpha of 0.5
 * @see {@link convertColor} Gives the channels of a space.
 * @see {@link lighten} Changes lightness by a step.
 */
export function setColorChannel({
    color,
    space,
    channel,
    value,
}: SetColorChannelArgumentsType): Required<RgbColorType> | undefined {
    const source = readOklabColor(color);
    if (source === undefined || !Number.isFinite(value)) return undefined;

    if (channel === "alpha") {
        return {
            ...toSrgbChannels(source),
            alpha: Math.min(Math.max(value, 0), 1),
        };
    }

    const changed = {
        ...toColorSpace(source, space),
        [channel]: limitChannel(space, channel, value),
    } as ColorSpaceValuesType[ColorSpaceType];

    return {
        ...mapOklabToSrgb(fromColorSpace(changed, space)),
        alpha: source.alpha,
    };
}

/** Wraps a hue, and keeps another channel inside its range. */
function limitChannel(
    space: ColorSpaceType,
    channel: string,
    value: number,
): number {
    if (channel === "hue") return wrapHue(value);
    const range = channelRanges[space][channel];

    return range ? Math.min(Math.max(value, range[0]), range[1]) : value;
}
