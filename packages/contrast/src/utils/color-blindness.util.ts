import {
    deuteranomalyMatrices,
    type MachadoMatrixType,
    protanomalyMatrices,
    tritanomalyMatrices,
} from "../data/machado-cvd-matrices.data.js";
import type { ColorBlindnessType } from "../simulate-color-blindness/simulate-color-blindness.type.js";
import type { RgbColorType } from "../types/color.type.js";
import { relativeLuminance } from "./luminance.util.js";
import { encodeChannel, linearizeChannel } from "./srgb.util.js";

/**
 * Returns the color as seen with a color vision deficiency at a severity from
 * 0 to 1. Alpha is kept. Channels may leave 0 to 255 after the matrix and are
 * clipped when they are written back to sRGB.
 */
export function simulateBlindness(
    color: Required<RgbColorType>,
    vision: ColorBlindnessType,
    severity: number,
): Required<RgbColorType> {
    const amount = severity > 0 ? Math.min(severity, 1) : 0;
    if (amount === 0) {
        return {
            red: color.red,
            green: color.green,
            blue: color.blue,
            alpha: color.alpha,
        };
    }

    const simulated =
        vision === "achromatopsia"
            ? simulateAchromatopsia(color, amount)
            : applyMachado(color, matricesFor(vision), amount);

    return { ...simulated, alpha: color.alpha };
}

/** Picks the Machado table for a dichromacy. */
function matricesFor(
    vision: Exclude<ColorBlindnessType, "achromatopsia">,
): readonly MachadoMatrixType[] {
    if (vision === "protanopia") return protanomalyMatrices;
    if (vision === "deuteranopia") return deuteranomalyMatrices;

    return tritanomalyMatrices;
}

/**
 * Applies the Machado matrix of a severity. A severity between two published
 * steps uses the linear blend of those two matrices, as the authors describe.
 */
function applyMachado(
    color: RgbColorType,
    matrices: readonly MachadoMatrixType[],
    severity: number,
): RgbColorType {
    const matrix = matrixAtSeverity(matrices, severity);
    const red = linearizeChannel(color.red);
    const green = linearizeChannel(color.green);
    const blue = linearizeChannel(color.blue);

    return {
        red: encodeChannel(
            matrix[0] * red + matrix[1] * green + matrix[2] * blue,
        ),
        green: encodeChannel(
            matrix[3] * red + matrix[4] * green + matrix[5] * blue,
        ),
        blue: encodeChannel(
            matrix[6] * red + matrix[7] * green + matrix[8] * blue,
        ),
    };
}

/** Returns the Machado matrix of a severity, blending neighbouring published steps. */
function matrixAtSeverity(
    matrices: readonly MachadoMatrixType[],
    severity: number,
): MachadoMatrixType {
    const scaled = severity * 10;
    const lowerIndex = Math.min(10, Math.floor(scaled));
    const upperIndex = Math.min(10, lowerIndex + 1);
    const weight = scaled - lowerIndex;
    const lower = matrices[lowerIndex]!;
    const upper = matrices[upperIndex]!;

    return [
        mix(lower[0], upper[0], weight),
        mix(lower[1], upper[1], weight),
        mix(lower[2], upper[2], weight),
        mix(lower[3], upper[3], weight),
        mix(lower[4], upper[4], weight),
        mix(lower[5], upper[5], weight),
        mix(lower[6], upper[6], weight),
        mix(lower[7], upper[7], weight),
        mix(lower[8], upper[8], weight),
    ];
}

/**
 * Mixes a color toward the gray of the same WCAG relative luminance. Severity
 * 1 is that gray; a lower severity is the linear-light blend of the two.
 */
function simulateAchromatopsia(
    color: RgbColorType,
    severity: number,
): RgbColorType {
    const red = linearizeChannel(color.red);
    const green = linearizeChannel(color.green);
    const blue = linearizeChannel(color.blue);
    const gray = relativeLuminance(color);

    return {
        red: encodeChannel(mix(red, gray, severity)),
        green: encodeChannel(mix(green, gray, severity)),
        blue: encodeChannel(mix(blue, gray, severity)),
    };
}

/** Linear blend from `from` to `to` by `weight`. */
function mix(from: number, to: number, weight: number): number {
    return from + (to - from) * weight;
}
