import { findSkinToneEntry, writeSkinTone } from "../utils/skin-tone.util.js";
import type { SetEmojiSkinToneOptionsType } from "./set-emoji-skin-tone.type.js";

/**
 * Gives an emoji a skin tone, changes it or takes it off.
 *
 * Every person in the emoji gets the same tone, also in a family of two
 * tones such as a handshake. The result is the form Unicode recommends,
 * with U+FE0F where it belongs. Text that is not one emoji with skin tones
 * comes back as it is. Nothing throws and no input is mutated.
 *
 * @example
 * setEmojiSkinTone({ emoji: "👋", tone: "medium" }) // "👋🏽"
 * setEmojiSkinTone({ emoji: "👋🏽", tone: "none" }) // "👋"
 * setEmojiSkinTone({ emoji: "😀", tone: "dark" }) // "😀"
 * @see {@link listEmojis} Marks the emoji that have skin tones.
 */
export function setEmojiSkinTone(options: SetEmojiSkinToneOptionsType): string {
    const { emoji, tone } = options;
    const entry = findSkinToneEntry(emoji);
    if (entry === undefined) return emoji;

    return tone === "none" ? entry.base : writeSkinTone(entry, tone);
}
