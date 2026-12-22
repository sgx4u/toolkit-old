import { blendColors } from "@sgx4u/color-toolkit";
import type { RgbColorType } from "@sgx4u/color-toolkit";
import { contrastRatio } from "../utils/contrast-ratio.util.js";
import { relativeLuminance } from "../utils/luminance.util.js";
import { readColor } from "../utils/read-color.util.js";
import type {
    GetGradientContrastArgumentsType,
    GradientContrastType,
} from "./get-gradient-contrast.type.js";

/** Ternary-search steps, enough to settle a fraction of a gradient segment. */
const searchStepCount = 40;

/** A lowest contrast on one segment, with the fraction along that segment. */
type SegmentMinimumType = {
    ratio: number;
    fraction: number;
};

/**
 * Returns the lowest WCAG 2.2 contrast of a text color over a gradient.
 *
 * The gradient interpolates in sRGB, in a straight line between each pair of
 * neighbouring stops, which is the CSS default when no interpolation space
 * is named. Stop positions are not needed: the lowest contrast is the same
 * wherever the stops sit, as long as each segment is drawn. On each segment
 * the search finds the true minimum, including a point inside the segment
 * where the text luminance is crossed and the contrast is 1. A see-through
 * foreground is blended over the gradient color at each point. The result
 * is `undefined` when there is no stop, when a string is not a color, or
 * when a stop is not fully opaque. The input is not changed.
 *
 * @returns The lowest ratio and where it happens, or `undefined` when the
 * gradient has no answer.
 * @example
 * getGradientContrast({ foreground: "black", stops: ["white", "white"] })
 * // { ratio: 21, stop: 0, fraction: 0 }
 * @example
 * getGradientContrast({
 *     foreground: "#777777",
 *     stops: ["#000000", "#ffffff"],
 * })
 * // { ratio: 1, stop: 0, fraction: 0.466... }
 * @see {@link getContrastRatio} Gives the ratio of text on one background.
 * @see {@link meetsWcagContrast} Checks one pair against a WCAG level.
 */
export function getGradientContrast({
    foreground,
    stops,
}: GetGradientContrastArgumentsType): GradientContrastType | undefined {
    const text = readColor(foreground);
    if (!text || stops.length === 0) return undefined;

    const parsed: Required<RgbColorType>[] = [];
    for (const stop of stops) {
        const channels = readColor(stop);
        if (!channels || channels.alpha < 1) return undefined;
        parsed.push(channels);
    }

    if (parsed.length === 1) {
        const background = parsed[0]!;

        return {
            ratio: contrastRatio(
                blendColors({ foreground: text, background })!,
                background,
            ),
            stop: 0,
            fraction: 0,
        };
    }

    let best: GradientContrastType = {
        ratio: Number.POSITIVE_INFINITY,
        stop: 0,
        fraction: 0,
    };
    for (let stop = 0; stop < parsed.length - 1; stop += 1) {
        const found = lowestOnSegment(text, parsed[stop]!, parsed[stop + 1]!);
        if (found.ratio < best.ratio) {
            best = { ratio: found.ratio, stop, fraction: found.fraction };
        }
    }

    return best;
}

/** Returns the lowest contrast of a text color on one sRGB gradient segment. */
function lowestOnSegment(
    text: Required<RgbColorType>,
    start: RgbColorType,
    end: RgbColorType,
): SegmentMinimumType {
    if (text.alpha === 1) {
        return lowestOpaqueOnSegment(text, start, end);
    }

    return lowestSeeThroughOnSegment(text, start, end);
}

/**
 * Finds the lowest contrast of an opaque text on a segment from the
 * background luminance: that luminance is convex along an sRGB blend, so
 * its range is known from its minimum and the two ends.
 */
function lowestOpaqueOnSegment(
    text: RgbColorType,
    start: RgbColorType,
    end: RgbColorType,
): SegmentMinimumType {
    const textLuminance = relativeLuminance(text);
    const luminanceAt = (fraction: number): number =>
        relativeLuminance(interpolate(start, end, fraction));
    const startLuminance = luminanceAt(0);
    const endLuminance = luminanceAt(1);
    const minimumFraction = minimizeConvex(luminanceAt);
    const minimumLuminance = luminanceAt(minimumFraction);
    const maximumLuminance = Math.max(startLuminance, endLuminance);

    if (
        textLuminance >= minimumLuminance &&
        textLuminance <= maximumLuminance
    ) {
        return {
            ratio: 1,
            fraction: crossingFraction(
                luminanceAt,
                textLuminance,
                minimumFraction,
                startLuminance,
                endLuminance,
            ),
        };
    }

    if (textLuminance < minimumLuminance) {
        return {
            ratio: contrastFromLuminance(textLuminance, minimumLuminance),
            fraction: minimumFraction,
        };
    }

    const fraction = startLuminance >= endLuminance ? 0 : 1;

    return {
        ratio: contrastFromLuminance(
            textLuminance,
            fraction === 0 ? startLuminance : endLuminance,
        ),
        fraction,
    };
}

/**
 * Finds the lowest contrast of a see-through text, whose visible color
 * changes with the gradient. Samples each stretch, then refines.
 */
function lowestSeeThroughOnSegment(
    text: Required<RgbColorType>,
    start: RgbColorType,
    end: RgbColorType,
): SegmentMinimumType {
    const contrastAt = (fraction: number): number => {
        const background = interpolate(start, end, fraction);

        return contrastRatio(
            blendColors({ foreground: text, background })!,
            background,
        );
    };
    const sampleCount = 64;
    let bestFraction = 0;
    let bestRatio = contrastAt(0);
    for (let sample = 1; sample <= sampleCount; sample += 1) {
        const left = (sample - 1) / sampleCount;
        const right = sample / sampleCount;
        const refined = refineMinimum(contrastAt, left, right);
        if (refined.ratio < bestRatio) {
            bestRatio = refined.ratio;
            bestFraction = refined.fraction;
        }
        const endRatio = contrastAt(right);
        if (endRatio < bestRatio) {
            bestRatio = endRatio;
            bestFraction = right;
        }
    }

    return { ratio: bestRatio, fraction: bestFraction };
}

/** Returns the sRGB color a straight blend reaches at `fraction`. */
function interpolate(
    start: RgbColorType,
    end: RgbColorType,
    fraction: number,
): RgbColorType {
    return {
        red: start.red + (end.red - start.red) * fraction,
        green: start.green + (end.green - start.green) * fraction,
        blue: start.blue + (end.blue - start.blue) * fraction,
    };
}

/** Finds the fraction of the minimum of a convex function on 0 to 1, an exact end when the minimum is there. */
function minimizeConvex(valueAt: (fraction: number) => number): number {
    let left = 0;
    let right = 1;
    for (let step = 0; step < searchStepCount; step += 1) {
        const first = left + (right - left) / 3;
        const second = right - (right - left) / 3;
        if (valueAt(first) < valueAt(second)) right = second;
        else left = first;
    }
    const middle = (left + right) / 2;
    const end = valueAt(0) <= valueAt(1) ? 0 : 1;

    return valueAt(end) <= valueAt(middle) ? end : middle;
}

/**
 * Finds a fraction where the background luminance equals the text
 * luminance. A convex luminance crosses that value at most twice.
 */
function crossingFraction(
    luminanceAt: (fraction: number) => number,
    textLuminance: number,
    minimumFraction: number,
    startLuminance: number,
    endLuminance: number,
): number {
    if (startLuminance === textLuminance) return 0;
    if (endLuminance === textLuminance) return 1;
    if (
        (startLuminance - textLuminance) *
            (luminanceAt(minimumFraction) - textLuminance) <=
        0
    ) {
        return bisectCrossing(luminanceAt, textLuminance, 0, minimumFraction);
    }

    return bisectCrossing(luminanceAt, textLuminance, minimumFraction, 1);
}

/** Returns the WCAG contrast of two luminances. */
function contrastFromLuminance(first: number, second: number): number {
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Refines the lowest contrast on a short stretch by ternary search. */
function refineMinimum(
    contrastAt: (fraction: number) => number,
    left: number,
    right: number,
): SegmentMinimumType {
    let low = left;
    let high = right;
    for (let step = 0; step < searchStepCount; step += 1) {
        const first = low + (high - low) / 3;
        const second = high - (high - low) / 3;
        if (contrastAt(first) < contrastAt(second)) high = second;
        else low = first;
    }
    const fraction = (low + high) / 2;

    return { ratio: contrastAt(fraction), fraction };
}

/** Bisects a luminance crossing on a stretch where the two ends lie on opposite sides. */
function bisectCrossing(
    luminanceAt: (fraction: number) => number,
    textLuminance: number,
    left: number,
    right: number,
): number {
    let low = left;
    let high = right;
    for (let step = 0; step < searchStepCount; step += 1) {
        const middle = (low + high) / 2;
        if (
            (luminanceAt(low) - textLuminance) *
                (luminanceAt(middle) - textLuminance) <=
            0
        ) {
            high = middle;
        } else {
            low = middle;
        }
    }

    return (low + high) / 2;
}
