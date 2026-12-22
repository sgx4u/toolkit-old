import { readTextArguments } from "../utils/arguments.util.js";
import { readLocale } from "../utils/locale.util.js";
import { transliterateText } from "../utils/transliteration.util.js";
import type { TransliterateArgumentsType } from "./transliterate.type.js";

/**
 * Maps text to Latin letters.
 *
 * The call takes the text itself or one arguments object. Latin, Greek,
 * Cyrillic, Arabic, Hebrew, and a compact Devanagari set are mapped. A
 * German locale (`de`) maps `ä` to `ae`, `ö` to `oe`, `ü` to `ue`, and
 * `ß` to `ss` before that table, so the umlaut is not reduced to a single
 * vowel. Other diacritics are dropped. Unmapped characters stay in place.
 * The result is in NFC. A malformed locale is ignored. Nothing throws and
 * no input is mutated.
 *
 * @example
 * transliterate("Äpfel") // "Apfel"
 * transliterate({ text: "Äpfel", locale: "de" }) // "Aepfel"
 * transliterate("Привет") // "Privet"
 * @see {@link slugifyTransliterated} Builds a slug from this mapping.
 * @see {@link removeDiacritics} Strips Latin marks and leaves other scripts.
 */
export function transliterate(
    input: string | TransliterateArgumentsType,
): string {
    const { text, locale } =
        readTextArguments<TransliterateArgumentsType>(input);

    return transliterateText(text, readLocale(locale));
}
