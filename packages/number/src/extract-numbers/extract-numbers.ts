import { englishCompactSuffixes } from "../constants/compact-suffixes.constant.js";
import { multiplyDecimals } from "../utils/decimal.util.js";

/** A word such as `million` after a number, with at most one space. */
const scaleWord =
    /\s?(thousand|lakhs?|lacs?|million|crores?|billion|trillion)(?![\p{L}\p{N}\p{M}_])/iuy;

/**
 * A short suffix that only an amount of money takes. After a space it must not
 * start a word, as the `T` of `T-shirt` or the `M` of `M&Ms` does.
 */
const moneySuffix =
    /(?:\s(?!(?:MM|[KMBT]|[BbMmTt][Nn]|Cr)[-&'’.][\p{L}\p{N}])(?:MM|[KMBT]|[BbMmTt][Nn]|Cr)|(?:MM|[KMBT]|[BbMmTt][Nn]|Cr)|k)(?![\p{L}\p{N}\p{M}_])/uy;

/** A minus sign before the currency sign of an amount, as in `-$5`. */
const signedMoney = /(?<![\p{L}\p{N}\p{M}_])[-−]\p{Lu}{0,3}\p{Sc}\s?$/u;

/**
 * A word with the digits that end it, which is skipped, or one number. The
 * number has thousands in groups of three, or the Indian groups of two
 * before the last three, or no groups, or only a fraction.
 */
const numberExpression =
    /[\p{L}\p{M}_]+(?:\d+(?:\.\d+)*)?|(?<number>(?:(?<![\p{L}\p{N}\p{M}_])[+\-−])?(?:(?:\d{1,3}(?:,\d{3})+(?!\d)|(?<!\d,)\d{1,2}(?:,\d{2})+,\d{3}(?!\d)|\d+)(?:\.\d+)?|(?<![\d.])\.\d+)(?:[eE][+-]?\d+)?)/gu;

/**
 * Finds numbers written in the text.
 *
 * A number may have a leading `+` or `-`, a decimal point, comma groups as
 * in `1,234.5` or the Indian `5,00,000`, and an exponent. A unit may follow
 * it, as in `5kg`; digits after a letter, as in `abc123`, are part of the
 * word and are not read. A hyphen after a letter or a digit is a separator,
 * so `2026-12-21` is three numbers. The comma is never a decimal sign:
 * `1.234,56` is read as `1.234` and `56`. An input with no number returns
 * `[]`. The words `thousand`, `lakh`, `million`, `crore`, `billion` and
 * `trillion` after a number are part of it. So are `K`, `k`, `M`, `MM`, `B`,
 * `T`, `mn`, `bn`, `tn` and `Cr` after an amount that a currency sign stands
 * before, as in `$1.5M`, `$5 M` or `$3bn`; elsewhere they are units, so `5M` is
 * 5. A lowercase `m` or `b` is a unit even after a currency sign, so `$5m` is 5.
 * A letter after a space is not a suffix when it starts a word, as in
 * `$20 T-shirt` or `$2 M&Ms`.
 * A minus sign before the currency sign, as in `-$5`, makes the amount
 * negative. Nothing throws and no input is mutated.
 *
 * @example
 * extractNumbers("paid 1,234.5 and -2e3") // [1234.5, -2000]
 * extractNumbers("₹5,00,000 for 12kg") // [500000, 12]
 * extractNumbers("$1.5M from 2 million users") // [1500000, 2000000]
 * extractNumbers("abc123") // []
 * extractNumbers("$20 T-shirt") // [20]
 * @see {@link parseLocaleNumber} Reads a number written for a locale.
 */
export function extractNumbers(text: string): number[] {
    const numbers: number[] = [];
    for (const { groups, index } of text.matchAll(numberExpression)) {
        const written = groups?.["number"];
        if (written === undefined) continue;

        const signed = Number(written.replaceAll(",", "").replace("−", "-"));
        const isNegated =
            /^\p{Nd}|^\./u.test(written) &&
            signedMoney.test(text.slice(Math.max(0, index - 7), index));
        const value = isNegated ? -signed : signed;
        const scaled = applySuffix(value, text, index, written.length);
        if (scaled !== undefined) numbers.push(scaled);
    }

    return numbers;
}

/**
 * `value`, written at `start`, times the suffixes after it, or `undefined` when
 * that is not a finite number.
 */
function applySuffix(
    value: number,
    text: string,
    start: number,
    length: number,
): number | undefined {
    if (!Number.isFinite(value)) return undefined;

    const isMoney = /\p{Sc}\s?$/u.test(
        text.slice(Math.max(0, start - 2), start),
    );
    let end = start + length;
    let scaled: number | undefined = value;
    let suffix =
        (isMoney ? matchAt(moneySuffix, text, end) : undefined) ??
        matchAt(scaleWord, text, end);
    while (suffix !== undefined && scaled !== undefined) {
        const word = suffix.trim();
        // `MM` is a million in finance.
        const multiplier =
            word === "MM"
                ? 1e6
                : englishCompactSuffixes.get(word.toLowerCase())!;
        scaled = multiplyDecimals(scaled, multiplier);
        end += suffix.length;
        suffix = matchAt(scaleWord, text, end);
    }

    return scaled;
}

/** The text that the sticky `pattern` reads at `index`. */
function matchAt(
    pattern: RegExp,
    text: string,
    index: number,
): string | undefined {
    pattern.lastIndex = index;

    return pattern.exec(text)?.[0];
}
