import { splitIntoUnits } from "../utils/units.util.js";
import { isEmojiGrapheme } from "../utils/emoji.util.js";

/**
 * Reports whether the text contains an emoji grapheme.
 *
 * A grapheme is an emoji when it is a keycap, a flag, an extended
 * pictograph, or an emoji with U+FE0F. Digits, `#`, `*` and a text-style
 * `©` without U+FE0F are not emoji. ZWJ sequences, skin tones and flags
 * count as one grapheme. Empty text is `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * hasEmoji("hi 😀") // true
 * hasEmoji("©") // false
 * hasEmoji("1") // false
 * @see {@link extractEmojis} Lists the emoji graphemes.
 * @see {@link removeEmojis} Drops the emoji graphemes.
 */
export function hasEmoji(text: string): boolean {
    for (const grapheme of splitIntoUnits(text, "grapheme")) {
        if (isEmojiGrapheme(grapheme)) return true;
    }

    return false;
}
