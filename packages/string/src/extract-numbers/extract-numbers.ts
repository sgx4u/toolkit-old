/**
 * A word with the digits that end it, which is skipped, or one number. The
 * number has thousands in groups of three, or the Indian groups of two
 * before the last three, or no groups, or only a fraction.
 */
const numberExpression =
    /[\p{L}\p{M}_]+(?:\d+(?:\.\d+)*)?|(?<number>(?:(?<![\p{L}\p{N}\p{M}_])[+\-−])?(?:(?:\d{1,3}(?:,\d{3})+(?!\d)|\d{1,2}(?:,\d{2})+,\d{3}(?!\d)|\d+)(?:\.\d+)?|(?<![\d.])\.\d+)(?:[eE][+-]?\d+)?)/gu;

/**
 * Finds numbers written in the text.
 *
 * A number may have a leading `+` or `-`, a decimal point, comma groups as
 * in `1,234.5` or the Indian `5,00,000`, and an exponent. A unit may follow
 * it, as in `5kg`; digits after a letter, as in `abc123`, are part of the
 * word and are not read. A hyphen after a letter or a digit is a separator,
 * so `2026-12-21` is three numbers. The comma is never a decimal sign:
 * `1.234,56` is read as `1.234` and `56`. An input with no number returns
 * `[]`. Nothing throws and no input is mutated.
 *
 * @example
 * extractNumbers("paid 1,234.5 and -2e3") // [1234.5, -2000]
 * extractNumbers("₹5,00,000 for 12kg") // [500000, 12]
 * extractNumbers("abc123") // []
 * @see {@link extractEmails} Finds email addresses.
 * @see {@link extractHashtags} Finds hashtags.
 * @see {@link parseLocaleNumber} Reads a number written for a locale.
 */
export function extractNumbers(text: string): number[] {
    const numbers: number[] = [];
    for (const { groups } of text.matchAll(numberExpression)) {
        const written = groups?.["number"];
        if (written === undefined) continue;

        const value = Number(written.replaceAll(",", "").replace("−", "-"));
        if (Number.isFinite(value)) numbers.push(value);
    }

    return numbers;
}
