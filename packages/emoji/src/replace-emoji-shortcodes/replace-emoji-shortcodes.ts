import { emojiShortcodeTable } from "../data/emoji-shortcodes.data.js";

let shortcodes: Map<string, string> | undefined;

/**
 * Replaces `:shortcode:` aliases with the matching emoji.
 *
 * Unknown codes stay as they are. Nothing throws and no input is mutated.
 *
 * @example
 * replaceEmojiShortcodes("hello :smile:") // "hello 😄"
 * replaceEmojiShortcodes(":not_a_code:") // ":not_a_code:"
 * @see {@link getEmojiName} Returns the English CLDR name of an emoji.
 */
export function replaceEmojiShortcodes(text: string): string {
    const table = getShortcodes();
    let result = "";
    let index = 0;
    while (index < text.length) {
        if (text.charAt(index) !== ":") {
            result += text.charAt(index);
            index += 1;
            continue;
        }

        const end = text.indexOf(":", index + 1);
        if (end === -1) {
            result += text.slice(index);
            break;
        }

        const alias = text.slice(index + 1, end);
        const emoji = table.get(alias);
        if (emoji === undefined) {
            result += text.charAt(index);
            index += 1;
            continue;
        }

        result += emoji;
        index = end + 1;
    }

    return result;
}

/** Builds the shortcode map on first use. */
function getShortcodes(): Map<string, string> {
    if (shortcodes !== undefined) return shortcodes;

    const table = new Map<string, string>();
    for (const line of emojiShortcodeTable.split("\n")) {
        const split = line.indexOf("\t");
        if (split === -1) continue;
        table.set(line.slice(0, split), line.slice(split + 1));
    }
    shortcodes = table;

    return table;
}
