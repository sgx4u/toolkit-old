import { splitIntoUnits } from "./units.util.js";

const emojiPresentationExpression = /\p{Emoji_Presentation}/u;
const regionalExpression = /\p{Regional_Indicator}/u;
const keycapExpression = /^[0-9#*]\uFE0F?\u20E3$/u;

/**
 * Whether `grapheme` is an emoji under the package rule.
 *
 * Digits, `#`, `*` and a text-style `©` without U+FE0F are not emoji.
 * Keycaps, flags, skin tones and ZWJ sequences are one grapheme and count.
 */
export function isEmojiGrapheme(grapheme: string): boolean {
    if (keycapExpression.test(grapheme)) return true;
    if (isFlagGrapheme(grapheme)) return true;
    if (emojiPresentationExpression.test(grapheme)) return true;
    if (grapheme.includes("\uFE0F") && /\p{Emoji}/u.test(grapheme)) {
        return true;
    }

    return false;
}

/** Lists the emoji graphemes of `text` in order. */
export function listEmojiGraphemes(text: string): string[] {
    return splitIntoUnits(text, "grapheme").filter((grapheme) =>
        isEmojiGrapheme(grapheme),
    );
}

/** Whether `grapheme` is a flag or a pair of regional indicators. */
function isFlagGrapheme(grapheme: string): boolean {
    const points = Array.from(grapheme);
    if (points.length < 2) return false;

    return points.every((point) => regionalExpression.test(point));
}
