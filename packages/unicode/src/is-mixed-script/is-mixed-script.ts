import { getScripts } from "../get-scripts/get-scripts.js";

/**
 * Tells whether a text mixes scripts in a way that ordinary writing does not.
 *
 * This is the "highly restrictive" rule of UTS #39. One script is never mixed.
 * Latin may be written with Japanese (Han, Hiragana, Katakana), with Korean
 * (Han, Hangul) or with Chinese (Han, Bopomofo). Every other mix is `true`,
 * such as Latin with Cyrillic. Spaces, digits and punctuation do not count.
 *
 * @example
 * isMixedScript("p\u0430ypal"); // true
 * isMixedScript("Tokyo 東京"); // false
 * @see {@link getScripts}
 */
export function isMixedScript(text: string): boolean {
    const scripts = getScripts(text);
    if (scripts.length < 2) return false;

    const others = scripts.filter((script) => script !== "Latin");

    return ![
        ["Han", "Hiragana", "Katakana"],
        ["Han", "Hangul"],
        ["Han", "Bopomofo"],
    ].some((allowed) => others.every((script) => allowed.includes(script)));
}
