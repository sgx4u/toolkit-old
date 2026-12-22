import { splitGraphemes } from "@sgx4u/string-toolkit";
import { isEmojiGrapheme } from "../utils/emoji.util.js";

/**
 * Reports whether the text contains an emoji grapheme.
 *
 * A grapheme is an emoji when it is a keycap, a flag, shown as an emoji by
 * default, or followed by U+FE0F. An emoji typed without U+FE0F counts
 * too, such as `❤`, `☀`, `✈` and `⚠`. Characters that are ordinary text do
 * not: digits, `#`, `*`, `©`, `®`, `™`, arrows, `‼`, `♥` and the other card
 * suits, `✔`, `✖`, `♀` and `♂`. ZWJ sequences, skin tones and flags count
 * as one grapheme. Empty text is `false`. Nothing throws and no input is
 * mutated.
 *
 * @example
 * hasEmoji("hi 😀") // true
 * hasEmoji("\u2764") // true
 * hasEmoji("©") // false
 * hasEmoji("1") // false
 * @see {@link extractEmojis} Lists the emoji graphemes.
 * @see {@link removeEmojis} Drops the emoji graphemes.
 */
export function hasEmoji(text: string): boolean {
    for (const grapheme of splitGraphemes(text)) {
        if (isEmojiGrapheme(grapheme)) return true;
    }

    return false;
}
