import type { RgbColorType } from "../types/color.type.js";
import { oklabToLinearSrgb, oklabToSrgb, srgbToOklab } from "./oklab.util.js";

/** Chroma below this is rounding noise, so the color is a neutral gray. */
const neutralChromaLimit = 1e-6;

/** The slack that lets a color on the edge of sRGB count as inside it. */
const gamutTolerance = 1e-6;

/** Bisections of the lightness move and of the chroma; enough to settle an 8-bit color. */
const bisectionStepCount = 24;

/** A color as OKLCH, with the hue as a unit direction on the green-red and blue-yellow plane. */
export type OklchType = {
    lightness: number;
    chroma: number;
    directionA: number;
    directionB: number;
};

/** A passing color, and how far its lightness is from the origin's. */
export type LightnessCandidateType = {
    color: RgbColorType;
    lightnessChange: number;
};

/** Rounds each channel to a whole number. */
export function roundColor(color: RgbColorType): RgbColorType {
    return {
        red: Math.round(color.red),
        green: Math.round(color.green),
        blue: Math.round(color.blue),
    };
}

/** Writes 8-bit channels as a lowercase `#rrggbb`, or gives `undefined` for no color. */
export function formatHex(color: RgbColorType | undefined): string | undefined {
    if (!color) return undefined;

    return `#${[color.red, color.green, color.blue]
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`;
}

/** Reads the OKLCH lightness and chroma of a color and the direction of its hue; a neutral gray gets no chroma. */
export function readOklch(color: RgbColorType): OklchType {
    const { lightness, a, b } = srgbToOklab(color);
    const chroma = Math.hypot(a, b);
    if (chroma < neutralChromaLimit) {
        return { lightness, chroma: 0, directionA: 0, directionB: 0 };
    }

    return {
        lightness,
        chroma,
        directionA: a / chroma,
        directionB: b / chroma,
    };
}

/**
 * Finds the passing color nearest to the origin on the way to a lightness end,
 * or `undefined` when that end does not pass.
 */
export function searchLightness(
    origin: OklchType,
    endLightness: number,
    passes: (color: RgbColorType) => boolean,
): LightnessCandidateType | undefined {
    const colorAt = (fraction: number): RgbColorType =>
        toDisplayColor({
            ...origin,
            lightness:
                origin.lightness + fraction * (endLightness - origin.lightness),
        });

    // A lower fraction is nearer the origin; the end is the last place to pass.
    let passingFraction = 1;
    let passingColor = colorAt(1);
    if (!passes(passingColor)) return undefined;

    let failingFraction = 0;
    for (let step = 0; step < bisectionStepCount; step += 1) {
        const fraction = (failingFraction + passingFraction) / 2;
        const color = colorAt(fraction);
        if (passes(color)) {
            passingFraction = fraction;
            passingColor = color;
        } else {
            failingFraction = fraction;
        }
    }

    // Measured on the color that is returned: two 8-bit colors can be in the
    // other order than the two points of the search they were rounded from.
    return {
        color: passingColor,
        lightnessChange: Math.abs(
            srgbToOklab(passingColor).lightness - origin.lightness,
        ),
    };
}

/** Turns an OKLCH color into 8-bit sRGB channels, lowering the chroma only as far as the color needs to be inside sRGB. */
export function toDisplayColor(color: OklchType): RgbColorType {
    const chroma = chromaInsideGamut(color);

    return roundColor(
        oklabToSrgb({
            lightness: color.lightness,
            a: chroma * color.directionA,
            b: chroma * color.directionB,
        }),
    );
}

/** Returns the chroma of a color, or the largest smaller chroma, at the same lightness and hue, that is inside sRGB. */
function chromaInsideGamut(color: OklchType): number {
    if (isInsideGamut(color, color.chroma)) return color.chroma;

    let inside = 0;
    let outside = color.chroma;
    for (let step = 0; step < bisectionStepCount; step += 1) {
        const middle = (inside + outside) / 2;
        if (isInsideGamut(color, middle)) inside = middle;
        else outside = middle;
    }

    return inside;
}

/** Tells whether a color with the given chroma is inside sRGB, within a small tolerance. */
function isInsideGamut(color: OklchType, chroma: number): boolean {
    return oklabToLinearSrgb({
        lightness: color.lightness,
        a: chroma * color.directionA,
        b: chroma * color.directionB,
    }).every(
        (light) => light >= -gamutTolerance && light <= 1 + gamutTolerance,
    );
}
