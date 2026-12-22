import { containsFullWidth } from "../utils/display-width.util.js";

/**
 * Reports whether `text` contains a wide or fullwidth character.
 *
 * Emoji presentation counts, because that grapheme occupies two columns.
 * Empty text is `false`. Nothing throws and no input is mutated.
 *
 * @example
 * hasFullWidthCharacter("あ") // true
 * hasFullWidthCharacter("abc") // false
 * @see {@link hasHalfWidthCharacter} Reports a halfwidth character.
 * @see {@link getDisplayWidth} Counts the columns of text.
 */
export function hasFullWidthCharacter(text: string): boolean {
    return containsFullWidth(text);
}
