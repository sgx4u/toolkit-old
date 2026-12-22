import { findHiddenCharacters } from "../find-hidden-characters/find-hidden-characters.js";
import { replaceHidden } from "../utils/replace-hidden.util.js";
import type { EscapeHiddenCharactersArgumentsType } from "./escape-hidden-characters.type.js";

/**
 * Writes each hidden character as `<U+200B>`, so a person can see it.
 *
 * It marks what {@link findHiddenCharacters} lists and leaves the rest of the
 * text as it is. The result is for showing, such as in a log or a review
 * screen; it cannot be turned back reliably.
 *
 * @example
 * escapeHiddenCharacters("pay\u200Bpal"); // "pay<U+200B>pal"
 * @see {@link findHiddenCharacters}
 */
export function escapeHiddenCharacters(
    input: string | EscapeHiddenCharactersArgumentsType,
): string {
    const text = typeof input === "string" ? input : input.text;

    return replaceHidden(
        text,
        findHiddenCharacters(input),
        ({ codePoint }) =>
            `<U+${codePoint.toString(16).toUpperCase().padStart(4, "0")}>`,
    );
}
