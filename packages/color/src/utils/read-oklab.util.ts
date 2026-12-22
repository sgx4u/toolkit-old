import type { ColorInputType, RgbColorType } from "../types/color.type.js";
import type { OklabValuesType } from "../types/color-space.type.js";
import { mapOklabToSrgb } from "./gamut.util.js";
import { type OklabColorType, srgbToOklab } from "./oklab.util.js";
import { fromOklch } from "./oklch.util.js";
import { parseColor } from "../parse-color/parse-color.js";

type ChannelsType = Pick<RgbColorType, "red" | "green" | "blue">;

/** A color read as OKLab, with its sRGB channels when it was written in sRGB. */
export type ReadColorType = OklabValuesType & { srgb?: ChannelsType };

/**
 * Reads a color argument as OKLab without clipping it to sRGB: `undefined`
 * for a string that is not a color, and for values that are not finite.
 */
export function readOklabColor(
    color: ColorInputType,
): ReadColorType | undefined {
    let result: ReadColorType;
    if (typeof color === "string") {
        const channels = parseColor(color);
        if (channels === undefined) return undefined;
        const written = readWrittenOklab(color);
        result = written
            ? { ...written, alpha: channels.alpha }
            : fromChannels(channels, channels.alpha);
    } else {
        result = fromChannels(color, color.alpha ?? 1);
    }

    return Number.isFinite(result.lightness + result.a + result.b)
        ? result
        : undefined;
}

/**
 * Returns the sRGB channels of a read color: the written ones when they are
 * inside sRGB, so no conversion changes them, and otherwise the gamut mapped
 * ones.
 */
export function toSrgbChannels(color: ReadColorType): ChannelsType {
    const written = color.srgb;
    if (
        written &&
        [written.red, written.green, written.blue].every(
            (channel) => channel >= 0 && channel <= 255,
        )
    ) {
        return written;
    }

    return mapOklabToSrgb(color);
}

/**
 * Reads the values of an `oklch()` or `oklab()` string as written, or
 * `undefined` for another notation. `parseColor` has accepted the string, so
 * only the numbers are read here; it clips them to sRGB.
 */
function readWrittenOklab(value: string): OklabColorType | undefined {
    const match = /^\s*(oklab|oklch)\(([^/)]*)/i.exec(value);
    if (match === null) return undefined;

    const isOklch = match[1]!.toLowerCase() === "oklch";
    const [first, second, third] = match[2]!.trim().split(/\s+/) as [
        string,
        string,
        string,
    ];
    const lightness = Math.min(Math.max(readAmount(first, 1), 0), 1);
    const secondAmount = readAmount(second, 0.4);
    if (!isOklch) {
        return { lightness, a: secondAmount, b: readAmount(third, 0.4) };
    }

    return fromOklch({
        lightness,
        chroma: Math.max(secondAmount, 0),
        hue: readDegrees(third),
    });
}

/** Reads a number, or a percentage that is `full` at 100%. */
function readAmount(text: string, full: number): number {
    const amount = Number.parseFloat(text);

    return text.endsWith("%") ? (amount / 100) * full : amount;
}

/** Reads a hue as degrees; `grad` is tested before `rad`, which it ends with. */
function readDegrees(text: string): number {
    const amount = Number.parseFloat(text);
    const unit = text.toLowerCase();
    if (unit.endsWith("turn")) return amount * 360;
    if (unit.endsWith("grad")) return amount * 0.9;
    if (unit.endsWith("rad")) return (amount / Math.PI) * 180;

    return amount;
}

/** Reads sRGB channels and an alpha as a read color. */
function fromChannels(
    { red, green, blue }: ChannelsType,
    alpha: number,
): ReadColorType {
    const srgb = { red, green, blue };

    return { ...srgbToOklab(srgb), alpha, srgb };
}
