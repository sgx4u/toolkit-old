import type { OklabColorType } from "./oklab.util.js";

/** A color as OKLCH: lightness from 0 to 1, chroma from 0, and the hue in degrees. */
export type OklchValuesType = {
    lightness: number;
    chroma: number;
    hue: number;
};

/** Chroma below this is rounding noise, so the color is a gray with hue 0. */
const neutralChromaLimit = 1e-6;

/** Converts OKLab to OKLCH; a gray gets chroma 0 and hue 0. */
export function toOklch({ lightness, a, b }: OklabColorType): OklchValuesType {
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

/** Converts OKLCH to OKLab. */
export function fromOklch({
    lightness,
    chroma,
    hue,
}: OklchValuesType): OklabColorType {
    const radians = (hue * Math.PI) / 180;

    return {
        lightness,
        a: chroma * Math.cos(radians),
        b: chroma * Math.sin(radians),
    };
}

/** Wraps a hue in degrees into 0 inclusive to 360 exclusive. */
export function wrapHue(hue: number): number {
    const wrapped = hue % 360;
    const positive = wrapped < 0 ? wrapped + 360 : wrapped;

    // Adding 360 to a tiny negative hue rounds to 360.
    return positive === 360 ? 0 : positive;
}
