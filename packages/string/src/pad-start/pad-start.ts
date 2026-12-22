import { padToLength } from "../utils/padding.util.js";
import type { PadStartArgumentsType } from "./pad-start.type.js";

/**
 * Pads `text` on the left until it reaches `maximumLength` units.
 *
 * The call takes one arguments object. A string that is already long
 * enough is returned unchanged. `NaN` and a negative length are `0`, and a
 * fraction is cut to a whole number. An empty `padString` leaves the text
 * unchanged. The padding added is at most 1,000,000 code units, and
 * the text is never cut. Nothing throws and no input is mutated.
 *
 * @example
 * padStart({ text: "a", maximumLength: 3 }) // "  a"
 * padStart({ text: "abcd", maximumLength: 2 }) // "abcd"
 * @see {@link pad} Pads with a chosen alignment.
 * @see {@link padEnd} Pads on the right.
 */
export function padStart({
    text,
    maximumLength,
    padString = " ",
    unit = "grapheme",
}: PadStartArgumentsType): string {
    return padToLength(text, maximumLength, padString, "start", unit);
}
