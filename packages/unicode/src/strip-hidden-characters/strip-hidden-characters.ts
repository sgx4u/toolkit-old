import { findHiddenCharacters } from "../find-hidden-characters/find-hidden-characters.js";
import { replaceHidden } from "../utils/replace-hidden.util.js";
import type { StripHiddenCharactersArgumentsType } from "./strip-hidden-characters.type.js";

/**
 * Removes the hidden characters from a text.
 *
 * It removes what {@link findHiddenCharacters} lists, so emoji, flags and the
 * joiners a script needs stay. A blank character is removed, not turned into a
 * space. A text with nothing hidden comes back as it is.
 *
 * @example
 * stripHiddenCharacters("pay\u200Bpal"); // "paypal"
 * @example
 * stripHiddenCharacters({ text: "a\u200B\u202Eb", kinds: ["bidi"] }); // "a\u200Bb"
 * @see {@link findHiddenCharacters}
 */
export function stripHiddenCharacters(
    input: string | StripHiddenCharactersArgumentsType,
): string {
    const text = typeof input === "string" ? input : input.text;

    return replaceHidden(text, findHiddenCharacters(input), () => "");
}
