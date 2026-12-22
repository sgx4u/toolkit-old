import { removeDiacritics } from "@sgx4u/string-toolkit";
import type { SearchFieldValueType } from "../types/search-field.type.js";

/** One word: letters, marks and digits, with any apostrophes between them. */
export const searchWordExpression: RegExp =
    /[\p{L}\p{M}\p{N}]+(?:['\u2018\u2019\u02BC][\p{L}\p{M}\p{N}]+)*/gu;

/** A letter of a script that does not put spaces between words. */
const unspacedExpression =
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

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

    return removeDiacritics(text.normalize("NFC"))
        .toLowerCase()
        .replaceAll("ς", "σ");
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
