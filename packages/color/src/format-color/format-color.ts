import type { RgbColorType } from "../types/color.type.js";
import { srgbToOklab } from "../utils/oklab.util.js";
import { readColor } from "../utils/read-color.util.js";
import type { FormatColorArgumentsType } from "./format-color.type.js";

/** Decimals kept on an `hsl()` hue, saturation and lightness; enough for every 8-bit color to read back. */
const hslDecimalCount = 1;

/** Decimals kept on an `oklch()` lightness, chroma and hue; enough for every 8-bit color to read back. */
const oklchDecimalCount = 5;

/** Decimals kept on an alpha written in `rgb()`, `hsl()` or `oklch()`. */
const alphaDecimalCount = 4;

/** Chroma below this is rounding noise, so the color is a gray with hue 0. */
const neutralChromaLimit = 1e-6;

/**
 * Writes a color as CSS text.
 *
 * The channels are first rounded to 8-bit, so `parseColor` of the result
 * reads back the same 8-bit red, green and blue. Hex is lowercase `#rrggbb`,
 * or `#rrggbbaa` when the alpha is below 1, with the alpha rounded to 8-bit
 * as well. `rgb()`, `hsl()` and `oklch()` use the modern space-separated
 * syntax, and add ` / alpha` only when the alpha is below 1. An `hsl()` hue,
 * saturation and lightness keep 1 decimal; an `oklch()` lightness, chroma and
 * hue keep 5. Trailing zeros are dropped. A gray has hue 0 in `hsl()` and
 * `oklch()`: CSS also accepts `none`, but 0 is accepted everywhere. A string
 * that is not a color gives `undefined`. The input is not changed.
 *
 * @example
 * formatColor({ color: "red", format: "hex" }) // "#ff0000"
 * formatColor({ color: "rgb(0 0 255 / 50%)", format: "hex" }) // "#0000ff80"
 * formatColor({ color: "#336699", format: "rgb" }) // "rgb(51 102 153)"
 * formatColor({ color: "white", format: "hsl" }) // "hsl(0 0% 100%)"
 * formatColor({ color: "black", format: "oklch" }) // "oklch(0 0 0)"
 * formatColor({ color: "not a color", format: "hex" }) // undefined
 * @see {@link parseColor} Reads the text this function writes.
 * @see {@link blendColors} Gives a solid color object that can then be written.
 */
export function formatColor({
    color,
    format,
}: FormatColorArgumentsType): string | undefined {
    const channels = readColor(color);
    if (!channels) return undefined;

    const rounded = {
        red: Math.round(channels.red),
        green: Math.round(channels.green),
        blue: Math.round(channels.blue),
        alpha: channels.alpha,
    };

    if (format === "hex") return formatHexColor(rounded);
    if (format === "rgb") return formatRgbColor(rounded);
    if (format === "hsl") return formatHslColor(rounded);

    return formatOklchColor(rounded);
}

/** Writes a color as `#rrggbb`, or as `#rrggbbaa` when the alpha is below 1. */
function formatHexColor(color: Required<RgbColorType>): string {
    const rgb = [color.red, color.green, color.blue]
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("");
    if (color.alpha >= 1) return `#${rgb}`;

    const alpha = Math.round(color.alpha * 255)
        .toString(16)
        .padStart(2, "0");

    return `#${rgb}${alpha}`;
}

/** Writes a color as `rgb(r g b)`, with ` / alpha` when the alpha is below 1. */
function formatRgbColor(color: Required<RgbColorType>): string {
    return `rgb(${color.red} ${color.green} ${color.blue}${formatAlphaSuffix(color.alpha)})`;
}

/** Writes a color as `hsl(h s% l%)`, with ` / alpha` when the alpha is below 1. */
function formatHslColor(color: Required<RgbColorType>): string {
    const { hue, saturation, lightness } = rgbToHsl(color);
    const roundedHue = wrapHue(Number(hue.toFixed(hslDecimalCount)));

    return `hsl(${formatDecimal(roundedHue, hslDecimalCount)} ${formatDecimal(saturation, hslDecimalCount)}% ${formatDecimal(lightness, hslDecimalCount)}%${formatAlphaSuffix(color.alpha)})`;
}

/** Writes a color as `oklch(l c h)`, with ` / alpha` when the alpha is below 1. */
function formatOklchColor(color: Required<RgbColorType>): string {
    const { lightness, chroma, hue } = rgbToOklch(color);
    const roundedChroma = Number(chroma.toFixed(oklchDecimalCount));
    const roundedHue =
        roundedChroma === 0
            ? 0
            : wrapHue(Number(hue.toFixed(oklchDecimalCount)));

    return `oklch(${formatDecimal(lightness, oklchDecimalCount)} ${formatDecimal(roundedChroma, oklchDecimalCount)} ${formatDecimal(roundedHue, oklchDecimalCount)}${formatAlphaSuffix(color.alpha)})`;
}

/** Returns ` / alpha` when the alpha is below 1, otherwise an empty string. */
function formatAlphaSuffix(alpha: number): string {
    if (alpha >= 1) return "";

    return ` / ${formatDecimal(alpha, alphaDecimalCount)}`;
}

/** Writes a number with a fixed decimal count and no trailing zeros. */
function formatDecimal(value: number, decimals: number): string {
    return String(Number(value.toFixed(decimals)));
}

/** Converts 8-bit sRGB channels to HSL, with hue in degrees and saturation and lightness in percent. */
function rgbToHsl(color: RgbColorType): {
    hue: number;
    saturation: number;
    lightness: number;
} {
    const red = color.red / 255;
    const green = color.green / 255;
    const blue = color.blue / 255;
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const lightness = (max + min) / 2;
    if (max === min) {
        return { hue: 0, saturation: 0, lightness: lightness * 100 };
    }

    const delta = max - min;
    const saturation =
        lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    let hue: number;
    if (max === red) hue = (green - blue) / delta + (green < blue ? 6 : 0);
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;

    return {
        hue: wrapHue(hue * 60),
        saturation: saturation * 100,
        lightness: lightness * 100,
    };
}

/** Converts 8-bit sRGB channels to OKLCH, with hue in degrees; a gray gets hue 0. */
function rgbToOklch(color: RgbColorType): {
    lightness: number;
    chroma: number;
    hue: number;
} {
    const { lightness, a, b } = srgbToOklab(color);
    const chroma = Math.hypot(a, b);
    if (chroma < neutralChromaLimit) {
        return { lightness, chroma: 0, hue: 0 };
    }

    return {
        lightness,
        chroma,
        hue: wrapHue((Math.atan2(b, a) * 180) / Math.PI),
    };
}

/** Wraps a hue in degrees into 0 inclusive to 360 exclusive. */
function wrapHue(hue: number): number {
    const wrapped = hue % 360;

    return wrapped < 0 ? wrapped + 360 : wrapped;
}
