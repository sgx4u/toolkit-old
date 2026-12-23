import { stripDiacritics } from "../utils/diacritics.util.js";
import { readLocale, toLowerCaseIn } from "../utils/locale.util.js";
import { limitMarkRuns, normalizeText } from "../utils/normalize.util.js";
import type { IsEqualTextArgumentsType } from "./is-equal-text.type.js";

/**
 * Reports whether two texts are equal after Unicode normalization.
 *
 * Both texts are normalized to NFC first, so a composed letter equals the
 * same letter written with a combining mark. `ignoreCase` then compares
 * with the case rules of `locale`, or with the locale-independent rules
 * when there is none. `ignoreDiacritics` then strips Latin diacritics.
 * Only the first 30 combining marks of a run are compared, which is more
 * than any real letter has, so that a long run is read in linear time.
 * Nothing throws and the inputs are not mutated.
 *
 * @example
 * isEqualText({ first: "café", second: "cafe\u0301" }) // true
 * isEqualText({ first: "Hello", second: "hello", ignoreCase: true }) // true
 * isEqualText({ first: "Café", second: "Cafe", ignoreDiacritics: true }) // true
 * @see {@link getSimilarity} Scores how close two texts are.
 * @see {@link removeDiacritics} Strips the Latin diacritics this comparison can ignore.
 */
export function isEqualText({
    first,
    second,
    ignoreCase = false,
    ignoreDiacritics = false,
    locale,
}: IsEqualTextArgumentsType): boolean {
    let left = normalizeText(limitMarkRuns(first), "NFC");
    let right = normalizeText(limitMarkRuns(second), "NFC");
    if (ignoreCase) {
        const tags = readLocale(locale);
        left = toLowerCaseIn(left, tags);
        right = toLowerCaseIn(right, tags);
    }
    if (ignoreDiacritics) {
        left = stripDiacritics(left);
        right = stripDiacritics(right);
    }

    return left === right;
}
