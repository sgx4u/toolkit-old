import type { RgbColorType } from "../types/color.type.js";
import type {
    ColorSpaceType,
    ColorSpaceValuesType,
} from "../types/color-space.type.js";
import { hslToRgb, hsvToRgb, rgbToHsl, rgbToHsv } from "./hsl.util.js";
import { type OklabColorType, srgbToOklab } from "./oklab.util.js";
import { fromOklch, toOklch } from "./oklch.util.js";
import { type ReadColorType, toSrgbChannels } from "./read-oklab.util.js";

/**
 * Writes an OKLab color as the values of a color space. `rgb`, `hsl` and
 * `hsv` can only hold sRGB, so a color outside it is gamut mapped first.
 */
export function toColorSpace<Space extends ColorSpaceType>(
    color: ReadColorType,
    space: Space,
): ColorSpaceValuesType[Space] {
    const { alpha } = color;
    let values: ColorSpaceValuesType[ColorSpaceType];
    if (space === "oklab") {
        values = { lightness: color.lightness, a: color.a, b: color.b, alpha };
    } else if (space === "oklch") {
        values = { ...toOklch(color), alpha };
    } else {
        const rgb = toSrgbChannels(color);
        if (space === "hsl") values = { ...rgbToHsl(rgb), alpha };
        else if (space === "hsv") values = { ...rgbToHsv(rgb), alpha };
        else values = { ...rgb, alpha };
    }

    return values as ColorSpaceValuesType[Space];
}

/** Reads the values of a color space as OKLab; the values must be in their ranges. */
export function fromColorSpace(
    values: ColorSpaceValuesType[ColorSpaceType],
    space: ColorSpaceType,
): OklabColorType {
    if (space === "oklab") return values as ColorSpaceValuesType["oklab"];
    if (space === "oklch") {
        return fromOklch(values as ColorSpaceValuesType["oklch"]);
    }
    if (space === "hsl") {
        return srgbToOklab(hslToRgb(values as ColorSpaceValuesType["hsl"]));
    }
    if (space === "hsv") {
        return srgbToOklab(hsvToRgb(values as ColorSpaceValuesType["hsv"]));
    }

    return srgbToOklab(values as Required<RgbColorType>);
}
