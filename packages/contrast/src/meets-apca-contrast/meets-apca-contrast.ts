import { getApcaContrast } from "../get-apca-contrast/get-apca-contrast.js";
import type {
    ApcaContrastUsageType,
    MeetsApcaContrastArgumentsType,
} from "./meets-apca-contrast.type.js";

const apcaThresholdByUsage: Record<ApcaContrastUsageType, number> = {
    "body-text-preferred": 90,
    "body-text": 75,
    "content-text": 60,
    "large-text": 45,
    "spot-text": 30,
    "non-text": 15,
};

/**
 * Tells whether a text color on a background reaches an APCA lightness
 * contrast.
 *
 * The absolute value of the Lc from `getApcaContrast` is compared with the
 * threshold as it is, without rounding. A pair has no answer when a string is not a color or when
 * `background` is not fully opaque, and the call then gives `undefined`. The
 * argument is not changed, and the call does not throw.
 *
 * @returns `true` when the absolute Lc is at least the threshold, `false`
 * when it is lower, and `undefined` when the pair has no Lc.
 * @example
 * meetsApcaContrast({ foreground: "#888", background: "#fff" })
 * // false
 * @example
 * meetsApcaContrast({
 *     foreground: "black",
 *     background: "white",
 *     usage: "body-text-preferred",
 * })
 * // true
 * @example
 * meetsApcaContrast({
 *     foreground: "#888",
 *     background: "#fff",
 *     threshold: 60,
 * })
 * // true
 * @see {@link getApcaContrast} Gives the Lc itself.
 * @see {@link meetsWcagContrast} Checks the WCAG 2.2 ratio of the same pair.
 */
export function meetsApcaContrast({
    foreground,
    background,
    usage = "body-text",
    threshold,
}: MeetsApcaContrastArgumentsType): boolean | undefined {
    const contrast = getApcaContrast({ foreground, background });
    const limit = threshold ?? apcaThresholdByUsage[usage];

    return contrast === undefined ? undefined : Math.abs(contrast) >= limit;
}
