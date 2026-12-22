import {
    germanTransliteration,
    transliterationByCharacter,
} from "../data/transliteration.data.js";
import { dropDiacritics } from "./slug.util.js";
import { limitMarkRuns, normalizeText } from "./normalize.util.js";

/**
 * Maps text to Latin letters with an already-read locale.
 *
 * Latin, Greek, Cyrillic, Arabic, Hebrew, and a compact Devanagari set are
 * mapped. A German locale maps `ä` to `ae`, `ö` to `oe`, `ü` to `ue`, and
 * `ß` to `ss` before that table. Other diacritics are dropped. Unmapped
 * characters stay in place. The result is in NFC.
 *
 * @example
 * transliterateText("Äpfel", ["de"]) // "Aepfel"
 */
export function transliterateText(
    text: string,
    locale: string[] | undefined,
): string {
    const german = usesGerman(locale);
    let mapped = "";
    for (const character of normalizeText(limitMarkRuns(text), "NFC")) {
        mapped += mapCharacter(character, german);
    }

    return dropDiacritics(mapped);
}

/** Whether `locale` asks for German orthography. */
function usesGerman(locale: string[] | undefined): boolean {
    if (locale === undefined) return false;

    return locale.some((tag) => languageOf(tag) === "de");
}

/** The language of a tag `readLocale` already accepted. */
function languageOf(tag: string): string | undefined {
    try {
        return new Intl.Locale(tag).language;
    } catch {
        return undefined;
    }
}

/**
 * Maps one character.
 *
 * German overrides win. The script map is next. A character that neither
 * lists is decomposed, and its parts are mapped.
 */
function mapCharacter(character: string, german: boolean): string {
    if (german) {
        const special = germanTransliteration[character];
        if (special !== undefined) return special;
    }

    const direct = transliterationByCharacter[character];
    if (direct !== undefined) return direct;

    let mapped = "";
    for (const piece of normalizeText(character, "NFD")) {
        mapped += transliterationByCharacter[piece] ?? piece;
    }

    return mapped;
}
