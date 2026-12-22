import { findHiddenCharacters } from "../find-hidden-characters/find-hidden-characters.js";

/**
 * Reads the ASCII text smuggled into a text as invisible tag characters.
 *
 * Tag characters repeat ASCII without showing anything, so a prompt or a paste
 * can carry instructions a person never sees. Every such character is read in
 * order, also across the visible text between them. The flags of England,
 * Scotland and Wales are not read. It returns `undefined` when there is no
 * hidden ASCII. Treat the result as untrusted text.
 *
 * @example
 * revealHiddenText("Hi\u{E0072}\u{E0075}\u{E006E}"); // "run"
 * revealHiddenText("Hi"); // undefined
 * @see {@link findHiddenCharacters}
 */
export function revealHiddenText(text: string): string | undefined {
    const hidden = findHiddenCharacters({ text, kinds: ["tag"] })
        .map(({ codePoint }) => codePoint - 0xe0000)
        .filter((code) => code >= 0x20 && code <= 0x7e)
        .map((code) => String.fromCharCode(code))
        .join("");

    return hidden === "" ? undefined : hidden;
}
