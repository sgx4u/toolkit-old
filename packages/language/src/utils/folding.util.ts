/**
 * The form text is compared in: composed (NFC), so an accent typed as a
 * separate mark is the same letter, and with a straight apostrophe for `’`.
 *
 * Only a comparison uses it. The result can differ in length, so offsets and
 * words shown to the caller come from the text as written.
 *
 * @example
 * foldText("banana’s") // "banana's"
 * foldText("cafe\u0301") === "caf\u00e9" // true
 */
export function foldText(text: string): string {
    return text.normalize("NFC").replaceAll("’", "'");
}
