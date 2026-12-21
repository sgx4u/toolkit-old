import type { StringUnitType } from "../types/string-unit.type.js";
import { getSegmenter } from "./segmenter.util.js";

/**
 * Splits text into graphemes, code points or code units, as a new array.
 *
 * Graphemes come from `Intl.Segmenter`, so a family emoji, a flag, a letter
 * with combining marks and `\r\n` are each one unit. A lone surrogate is one
 * unit in every mode.
 *
 * @example
 * splitIntoUnits("e\u0301a") // ["e\u0301", "a"]
 * splitIntoUnits("e\u0301a", "codePoint") // ["e", "\u0301", "a"]
 */
export function splitIntoUnits(
    text: string,
    unit: StringUnitType = "grapheme",
): string[] {
    if (unit === "codeUnit") return text.split("");
    if (unit === "codePoint") return Array.from(text);
    if (isPlainAscii(text)) return text.split("");

    const units: string[] = [];
    for (const { segment } of getSegmenter("grapheme").segment(text)) {
        units.push(segment);
    }

    return units;
}

/**
 * Counts the units of text without building the list where it can.
 *
 * @example
 * countUnits("👨‍👩‍👧") // 1
 * countUnits("👨‍👩‍👧", "codeUnit") // 8
 */
export function countUnits(
    text: string,
    unit: StringUnitType = "grapheme",
): number {
    if (unit === "codeUnit" || (unit === "grapheme" && isPlainAscii(text))) {
        return text.length;
    }

    return splitIntoUnits(text, unit).length;
}

/**
 * Whether every code unit is ASCII and none is a carriage return, so each
 * code unit is one grapheme.
 */
export function isPlainAscii(text: string): boolean {
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code > 126 || code === 13) return false;
    }

    return true;
}
