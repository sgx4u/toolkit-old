import { limitMarkRuns, normalizeText } from "./normalize.util.js";

/**
 * One character that belongs in a slug: a letter, a digit, or a mark that
 * carries part of a word. Emoji and symbol marks are left out.
 */
const slugCharacterExpression =
    /(?![\u20d0-\u20ff]|[\ufe00-\ufe0f]|[\u{e0100}-\u{e01ef}])[\p{L}\p{M}\p{Nd}]/u;

/**
 * Marks that decorate a letter: the combining diacritic blocks, Hebrew
 * points, and Arabic vowel signs.
 *
 * Other marks carry the word or the glyph itself, such as Hindi vowel
 * signs, the voicing marks of kana, and the variation selector in an
 * emoji, so `\p{M}` would be too wide.
 */
const diacriticPattern =
    "(?:[\\u0300-\\u036f]|[\\u0591-\\u05bd]|[\\u05bf\\u05c1\\u05c2\\u05c4\\u05c5\\u05c7]|[\\u064b-\\u0652]|\\u0670|[\\u1ab0-\\u1aff]|[\\u1dc0-\\u1dff]|[\\ufe20-\\ufe2f])";
const diacriticExpression = /* @__PURE__ */ new RegExp(diacriticPattern, "gu");

// An apostrophe inside a word, which a slug drops rather than splits at.
const innerApostropheExpression = /(?<=[\p{L}\p{M}])['’](?=\p{L})/gu;

/**
 * Splits text into the runs of slug characters that a separator joins.
 *
 * An apostrophe between two letters is dropped first, so `don't` is one run. A soft
 * hyphen is dropped too.
 *
 * @example
 * splitSlugRuns("hello world") // ["hello", "world"]
 */
export function splitSlugRuns(text: string): string[] {
    const runs: string[] = [];
    let current = "";
    const joined = text
        .replaceAll("\u00ad", "")
        .replace(innerApostropheExpression, "");
    for (const character of joined) {
        if (slugCharacterExpression.test(character)) {
            current += character;
            continue;
        }

        if (current.length > 0) {
            runs.push(current);
            current = "";
        }
    }

    if (current.length > 0) runs.push(current);

    return runs;
}

/**
 * Removes diacritic marks and returns the rest in NFC.
 *
 * @example
 * dropDiacritics("Café") // "Cafe"
 */
export function dropDiacritics(text: string): string {
    return normalizeText(
        normalizeText(limitMarkRuns(text), "NFD").replace(
            diacriticExpression,
            "",
        ),
        "NFC",
    );
}
