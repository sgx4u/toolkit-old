import { splitGraphemes } from "@sgx4u/string-toolkit";
import { isEmojiGrapheme } from "../utils/emoji.util.js";
import { removeVariationSelectors } from "../utils/key.util.js";
import { getShortcodesByEmoji } from "../utils/shortcode.util.js";
import { findSkinToneEntry, writeSkinTone } from "../utils/skin-tone.util.js";

const slackTones = [
    "light",
    "medium-light",
    "medium",
    "medium-dark",
    "dark",
] as const;

/**
 * Writes the emoji of a text as `:shortcode:` aliases.
 *
 * Each emoji gets its preferred GitHub shortcode, with or without U+FE0F.
 * An emoji with one skin tone gets the Slack form, such as
 * `:wave::skin-tone-4:`. An emoji with no shortcode, such as one with two
 * different tones, stays as it is. `replaceEmojiShortcodes` reads the codes
 * back, except a code that ends up directly next to a Latin letter or a digit.
 * Nothing throws and no input is mutated.
 *
 * @example
 * replaceEmojisWithShortcodes("hi 😄") // "hi :smile:"
 * replaceEmojisWithShortcodes("👋🏽") // ":wave::skin-tone-4:"
 * @see {@link replaceEmojiShortcodes} Turns the codes back into emoji.
 */
export function replaceEmojisWithShortcodes(text: string): string {
    let result = "";
    for (const grapheme of splitGraphemes(text)) {
        result += isEmojiGrapheme(grapheme)
            ? (writeShortcodes(grapheme) ?? grapheme)
            : grapheme;
    }

    return result;
}

/** The codes of one emoji, or `undefined` when it has none. */
function writeShortcodes(emoji: string): string | undefined {
    const shortcodes = getShortcodesByEmoji();
    const key = removeVariationSelectors(emoji);
    const alias = shortcodes.get(key)?.[0];
    if (alias !== undefined) return `:${alias}:`;

    const entry = findSkinToneEntry(emoji);
    if (entry === undefined) return undefined;

    const tone = slackTones.findIndex(
        (each) => removeVariationSelectors(writeSkinTone(entry, each)) === key,
    );
    const base = shortcodes.get(removeVariationSelectors(entry.base))?.[0];
    if (tone === -1 || base === undefined) return undefined;

    return `:${base}::skin-tone-${tone + 2}:`;
}
