/**
 * The form two spellings of a name share: without case, accents and
 * punctuation, with `&` read as "and", a leading "the" dropped and "St" read
 * as "Saint".
 */
export function toNameKey(name: string): string {
    return name
        .normalize("NFKD")
        .replace(/\p{M}+/gu, "")
        .toLowerCase()
        .replaceAll("&", " and ")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim()
        .replace(/^the /, "")
        .replace(/(^| )st(?= )/g, "$1saint");
}
