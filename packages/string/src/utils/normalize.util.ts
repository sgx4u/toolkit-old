/**
 * Normalizes text and returns the original when `normalize` refuses the
 * form, so a caller never sees a throw.
 *
 * @example
 * normalizeText("e\u0301", "NFC") // "é"
 */
export function normalizeText(
    text: string,
    form: "NFC" | "NFD" | "NFKC" | "NFKD",
): string {
    try {
        return text.normalize(form);
    } catch {
        return text;
    }
}

/**
 * Cuts every run of combining marks to 30, the limit of the Unicode
 * stream-safe text format. No real letter has more.
 *
 * `String.prototype.normalize` takes quadratic time to sort a long run.
 *
 * @example
 * limitMarkRuns("a" + "\u0301".repeat(40)).length // 31
 */
export function limitMarkRuns(text: string): string {
    return text.replace(/(\p{M}{30})\p{M}+/gu, "$1");
}
