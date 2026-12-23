import { removeDiacritics } from "@sgx4u/string-toolkit";
import type { SearchFieldValueType } from "../types/search-field.type.js";
import {
    invisibleCharacterClass,
    removeInvisibleCharacters,
} from "./invisible-characters.util.js";

/**
 * One character with what is read as part of it: its marks and, for Korean
 * written in parts, the vowel and final consonant of the syllable. Marks on
 * their own are one too.
 */
export const clusterExpression: RegExp = /\P{M}[\p{M}\u1160-\u11FF]*|\p{M}+/gu;

/** A character of a script that does not put spaces between words. */
const unspacedScripts =
    "[\\p{scx=Han}\\p{scx=Hiragana}\\p{scx=Katakana}\\p{scx=Thai}\\p{scx=Lao}\\p{scx=Khmer}\\p{scx=Myanmar}]";

/**
 * A letter or a digit. The modifier apostrophe U+02BC is a letter to Unicode
 * and is read as an apostrophe here.
 */
const wordCharacter = "(?!\\u02BC)[\\p{L}\\p{N}]";

const unspacedExpression = /* @__PURE__ */ new RegExp(
    `(?!\\u02BC)${unspacedScripts}`,
    "u",
);

/**
 * One word, and the one place that says where a word ends for every function
 * that splits words itself. A word is letters, marks and digits, with any
 * invisible character between them. It also ends where a script written
 * without spaces meets another, so `iPhone` is a word of its own inside
 * Japanese. A word of another script may hold apostrophes.
 */
export const searchWordExpression: RegExp =
    /* @__PURE__ */ createWordExpression();

/** Builds the expression of one word. */
function createWordExpression(): RegExp {
    // ASCII is named first, as most text is and the check is much faster.
    const spaced = `(?:[0-9A-Za-z]|(?!${unspacedScripts})${wordCharacter})`;
    const unspaced = `(?=${unspacedScripts})${wordCharacter}`;
    const inside = `\\p{M}|[${invisibleCharacterClass}]`;
    const run = `${spaced}(?:${spaced}|${inside})*`;

    return new RegExp(
        `${run}(?:['\\u2018\\u2019\\u02BC][${invisibleCharacterClass}]*${run})*|${unspaced}(?:${unspaced}|${inside})*`,
        "gu",
    );
}

/**
 * Lists the words of `text` without case, Latin accents and apostrophes, with
 * full-width letters and digits as ordinary ones.
 *
 * @example
 * listSearchWords("O'Brien, Café-2") // ["obrien", "cafe", "2"]
 */
export function listSearchWords(text: string): string[] {
    const words = foldSearchText(text).match(searchWordExpression) ?? [];

    return words.map((word) => word.replace(/['\u2018\u2019\u02BC]/g, ""));
}

/**
 * Writes `text` without case, Latin accents and invisible characters, with
 * full-width letters and digits as ordinary ones.
 *
 * @example
 * foldSearchText("Éric") // "eric"
 */
export function foldSearchText(text: string): string {
    if (!/\P{ASCII}/u.test(text)) return text.toLowerCase();

    const visible = removeInvisibleCharacters(text);

    return foldCase(removeDiacritics(foldWidth(visible).normalize("NFC")));
}

/**
 * Writes the full-width letters and digits of `text`, as East Asian keyboards
 * type them, as ordinary ones. The length stays the same.
 *
 * @example
 * foldWidth("ＡＢＣ１") // "ABC1"
 */
export function foldWidth(text: string): string {
    return text.replace(/[\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A]/g, (wide) =>
        wide.normalize("NFKC"),
    );
}

/**
 * Writes `text` without case. The Greek final sigma is written as any other
 * sigma.
 *
 * @example
 * foldCase("ΟΔΟΣ") // "οδοσ"
 */
export function foldCase(text: string): string {
    return text.toLowerCase().replaceAll("ς", "σ");
}

/**
 * Whether `word` has a letter of a script written without spaces, such as
 * Chinese, Japanese or Thai, so that a part of it can be a word.
 *
 * @example
 * isUnspacedWord("東京") // true
 */
export function isUnspacedWord(word: string): boolean {
    return unspacedExpression.test(word);
}

/**
 * Lists the texts that a field value holds.
 *
 * @example
 * listFieldTexts(["a", 2]) // ["a", "2"]
 * listFieldTexts(undefined) // []
 */
export function listFieldTexts(value: SearchFieldValueType): string[] {
    const values: readonly unknown[] = Array.isArray(value) ? value : [value];
    const texts: string[] = [];
    for (const entry of values) {
        if (typeof entry === "string") texts.push(entry);
        else if (typeof entry === "number") texts.push(String(entry));
    }

    return texts;
}
