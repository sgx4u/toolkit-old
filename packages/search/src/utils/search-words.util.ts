import { removeDiacritics } from "@sgx4u/string-toolkit";
import type { SearchFieldValueType } from "../types/search-field.type.js";

/**
 * One word: a letter or a digit, then letters, marks and digits, with any
 * apostrophes between them. Marks on their own, such as the invisible one in
 * some emoji, are no word.
 */
export const searchWordExpression: RegExp =
    /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['\u2018\u2019\u02BC][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;

/**
 * One character with what is read as part of it: its marks and, for Korean
 * written in parts, the vowel and final consonant of the syllable. Marks on
 * their own are one too.
 */
export const clusterExpression: RegExp = /\P{M}[\p{M}\u1160-\u11FF]*|\p{M}+/gu;

/** A letter of a script that does not put spaces between words. */
const unspacedExpression =
    /[\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Thai}\p{scx=Lao}\p{scx=Khmer}\p{scx=Myanmar}]/u;

/**
 * Lists the words of `text` without case, Latin accents and apostrophes.
 *
 * @example
 * listSearchWords("O'Brien, Café-2") // ["obrien", "cafe", "2"]
 */
export function listSearchWords(text: string): string[] {
    const words = foldSearchText(text).match(searchWordExpression) ?? [];

    return words.map((word) => word.replace(/['\u2018\u2019\u02BC]/g, ""));
}

/**
 * Writes `text` without case and Latin accents.
 *
 * @example
 * foldSearchText("Éric") // "eric"
 */
export function foldSearchText(text: string): string {
    if (!/\P{ASCII}/u.test(text)) return text.toLowerCase();

    return foldCase(removeDiacritics(text.normalize("NFC")));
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
