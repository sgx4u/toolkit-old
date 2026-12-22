import { maximumGeneratedLength } from "../constants/limits.constant.js";
import type { StringUnitType } from "../types/string-unit.type.js";
import { toCount } from "./count.util.js";
import { splitIntoUnits } from "./units.util.js";

/** Where the original text sits after padding. */
export type PadAlignType = "start" | "end" | "center";

/**
 * Pads `text` out to `maximumLength` units.
 *
 * A string that is already long enough is returned unchanged. An empty
 * `padString` leaves `text` unchanged. The padding is at most
 * `maximumGeneratedLength` code units, and `text` is never cut.
 */
export function padToLength(
    text: string,
    maximumLength: number,
    padString: string,
    align: PadAlignType,
    unit: StringUnitType,
): string {
    const target = toCount(maximumLength);
    const units = splitIntoUnits(text, unit);
    if (units.length >= target) return text;
    if (padString.length === 0) return text;

    const deficit = target - units.length;
    const padding = repeatPad(padString, deficit, unit);
    if (align === "end") return text + padding;
    if (align === "start") return padding + text;

    const paddingUnits = splitIntoUnits(padding, unit);
    const startCount = Math.floor(paddingUnits.length / 2);

    return (
        paddingUnits.slice(0, startCount).join("") +
        text +
        paddingUnits.slice(startCount).join("")
    );
}

/**
 * Repeats `padString` until it covers `count` units, then slices it.
 *
 * The result is at most `maximumGeneratedLength` code units.
 */
export function repeatPad(
    padString: string,
    count: number,
    unit: StringUnitType,
): string {
    const padUnits = splitIntoUnits(padString, unit);
    if (padUnits.length === 0 || count <= 0) return "";

    const copies = Math.floor(count / padUnits.length);
    const remainder = count % padUnits.length;
    const repeated = repeatText(padString, copies);
    const tail = padUnits.slice(0, remainder).join("");

    return clampGenerated(repeated + tail);
}

/**
 * Repeats `text` `count` times without throwing, and without growing past
 * `maximumGeneratedLength` code units.
 */
export function repeatText(text: string, count: number): string {
    if (count <= 0 || text.length === 0) return "";

    const maximumCopies = Math.floor(maximumGeneratedLength / text.length);
    const copies = Math.min(count, maximumCopies);
    if (copies <= 0) return text.slice(0, maximumGeneratedLength);

    try {
        return text.repeat(copies);
    } catch {
        return text.slice(0, maximumGeneratedLength);
    }
}

/** Cuts generated text to `maximumGeneratedLength` code units. */
export function clampGenerated(text: string): string {
    return text.length <= maximumGeneratedLength
        ? text
        : text.slice(0, maximumGeneratedLength);
}
