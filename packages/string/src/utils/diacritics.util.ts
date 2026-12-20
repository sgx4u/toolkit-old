import { normalizeText } from "./normalize.util.js";

/**
 * Letters whose NFD form does not split into a base letter plus marks.
 *
 * The values are the ASCII spellings this package uses. Upper and lower
 * case are both listed so a later case step can still run.
 */
const latinLetterMap: Readonly<Record<string, string>> = {
    ß: "ss",
    ẞ: "SS",
    Æ: "AE",
    æ: "ae",
    Ø: "O",
    ø: "o",
    Ð: "D",
    ð: "d",
    Þ: "TH",
    þ: "th",
    Ł: "L",
    ł: "l",
    Œ: "OE",
    œ: "oe",
    Đ: "D",
    đ: "d",
    ı: "i",
};

/** Combining marks that decorate a Latin letter. */
const latinMarkPattern =
    "(?:[\\u0300-\\u036f]|[\\u1ab0-\\u1aff]|[\\u1dc0-\\u1dff]|[\\ufe20-\\ufe2f])";

/** A Latin letter that is not plain ASCII, with the marks on it. */
const decoratedLatinExpression = /* @__PURE__ */ new RegExp(
    `[A-Za-z]${latinMarkPattern}+|(?![A-Za-z])\\p{Script=Latin}${latinMarkPattern}*`,
    "gu",
);

/**
 * Removes the diacritics of Latin letters and maps a few of them to ASCII.
 *
 * Diacritics are removed first, so `Å` becomes `A` and `ǿ` becomes `ø`.
 * Then the letters that have no marks to remove are mapped: `ø` becomes `o`
 * and sharp s becomes `ss`. Other scripts stay exactly as they are.
 *
 * @example
 * stripDiacritics("Éric") // "Eric"
 */
export function stripDiacritics(text: string): string {
    return text.replace(decoratedLatinExpression, (cluster) => {
        const first = Array.from(cluster)[0] as string;
        const base = Array.from(normalizeText(first, "NFD"))[0] as string;

        return latinLetterMap[base] ?? base;
    });
}
