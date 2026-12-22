import { emojiNameTable } from "../data/emoji-names.data.js";

let names: Map<string, string> | undefined;

/**
 * Returns the English CLDR short name of an emoji.
 *
 * Skin-tone and flag sequences are included. Anything that is not a known
 * emoji returns `undefined`. Nothing throws and no input is mutated.
 *
 * @example
 * getEmojiName("😀") // "grinning face"
 * getEmojiName("👍🏻") // "thumbs up: light skin tone"
 * getEmojiName("hello") // undefined
 * @see {@link listEmojis} Lists every emoji with its name.
 * @see {@link replaceEmojiShortcodes} Turns a `:shortcode:` into an emoji.
 */
export function getEmojiName(emoji: string): string | undefined {
    const table = getNames();
    const direct = table.get(emoji);
    if (direct !== undefined) return direct;

    const withoutSelector = emoji.replaceAll("\uFE0F", "");
    const stripped = table.get(withoutSelector);
    if (stripped !== undefined) return stripped;

    return table.get(`${withoutSelector}\uFE0F`);
}

/** Builds the name map on first use. */
function getNames(): Map<string, string> {
    if (names !== undefined) return names;

    const table = new Map<string, string>();
    for (const line of emojiNameTable.split("\n")) {
        const split = line.indexOf("\t");
        if (split === -1) continue;
        table.set(line.slice(0, split), line.slice(split + 1));
    }
    names = table;

    return table;
}
