/** The letters that NFKD does not take apart, with their plain spelling. */
const plainLetters: Readonly<Record<string, string>> = {
    ı: "i",
    ł: "l",
    đ: "d",
    ø: "o",
    æ: "ae",
    œ: "oe",
    ð: "d",
    þ: "th",
    ħ: "h",
    ß: "ss",
};

/**
 * The form two spellings of a name share: without case, accents and
 * punctuation, with `&` read as "and", a leading "the" dropped and "St" read
 * as "Saint". Letters such as `ł` and `ø` read as their plain letters, and
 * dotted initials such as "U.K." as one word.
 */
export function toNameKey(name: string): string {
    return name
        .normalize("NFKD")
        .replace(/\p{M}+/gu, "")
        .replace(/(?<!\p{L})(\p{L})\.(?=\p{L}(?!\p{L}))/gu, "$1")
        .toLowerCase()
        .replace(/[ʻʼ]/g, "")
        .replace(/[ıłđøæœðþħß]/g, (letter) => plainLetters[letter] ?? letter)
        .replaceAll("&", " and ")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()
        .replace(/^the /, "")
        .replace(/(^| )st(?= )/g, "$1saint");
}
