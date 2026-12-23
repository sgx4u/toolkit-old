import type { MoneyType } from "../types/money.type.js";
import { parseCompactNumber, parseCurrency } from "@sgx4u/number-toolkit";
import type { ParseMoneyArgumentsType } from "./parse-money.type.js";
import { readRatio } from "../utils/decimal.util.js";
import { assertCurrencyCode } from "../utils/money.util.js";
import { createMoneyFormatter } from "../utils/format.util.js";
import { currencyMarks } from "../data/currency-marks.data.js";
import { getCurrencyExponent } from "../get-currency-exponent/get-currency-exponent.js";

/**
 * Largest amount read from text, in minor units. A number holds every digit up
 * to here.
 */
const maximumAmount = 10n ** 15n;

/** Longest text read. */
const maximumLength = 100;

/**
 * Invisible marks that set the direction of text, and the zero-width space that
 * stands for the escudo of Cape Verde.
 */
const directionMarks = /[\u061C\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** Signs and parentheses, which are neither currency marks nor suffixes. */
const signs = /[()+\u2212-]/g;

/** A written amount cut into its number and the text on each side. */
type WrittenType = { before: string; number: string; after: string };

/**
 * Reads an amount written for a locale into a money value of a currency you
 * name.
 *
 * The text is read as `parseCurrency` of `@sgx4u/number-toolkit` reads it: the
 * digits and separators of the locale, a minus sign or parentheses for a
 * negative amount, and a suffix such as `K`, `lakh` or `Cr`, which is part of
 * the amount. A text with no currency mark is read as `currency`. A mark must
 * be one of `currency`: its code, a symbol `Intl` writes for it in the locale
 * or in English, or a common way of writing it. A mark that several currencies
 * share, such as `$` or `kr`, counts for each of them. Text that is not such an
 * amount, names another currency, has more decimals than the currency, is above
 * 10^15 minor units or is longer than 100 characters gives `undefined`;
 * nothing is rounded.
 *
 * @throws {@link RangeError} When `currency` is not three letters, or the
 * locale is not a language tag.
 * @example
 * parseMoney({ text: "$1,234.50", currency: "USD" }) // { amount: 123450, currency: "USD" }
 * parseMoney({ text: "1.234,50 €", currency: "EUR", locale: "de" }) // { amount: 123450, currency: "EUR" }
 * parseMoney({ text: "$1.2K", currency: "USD" }) // { amount: 120000, currency: "USD" }
 * parseMoney({ text: "€5", currency: "USD" }) // undefined
 * parseMoney({ text: "¥1.5", currency: "JPY" }) // undefined
 * @see {@link formatMoney}
 * @see {@link fromMajorUnits} Reads a plain decimal.
 */
export function parseMoney({
    text,
    currency,
    locale = "en",
}: ParseMoneyArgumentsType): MoneyType | undefined {
    assertCurrencyCode(currency, "parseMoney", "currency");
    const code = currency.toUpperCase();
    const marks = readMarks(code, locale);
    if (text.length > maximumLength) return undefined;

    const value = parseCurrency({ text, locale });
    if (value === undefined) return undefined;

    const written = splitWritten(text);
    if (!isWrittenIn(written, code, marks, locale)) return undefined;
    if (!keepsEveryDigit(written.number, value)) return undefined;

    const ratio = readRatio(value)!;
    const scaled = ratio.numerator * 10n ** BigInt(getCurrencyExponent(code));
    const amount = scaled / ratio.denominator;
    if (scaled % ratio.denominator !== 0n) return undefined;
    if (amount > maximumAmount || amount < -maximumAmount) return undefined;

    return { amount: Number(amount), currency: code };
}

/**
 * The ways of writing `currency` in `locale`, without dots or spaces, or a
 * `RangeError` for a locale `Intl` cannot read.
 */
function readMarks(currency: string, locale: string): Set<string> {
    const marks = new Set<string>();
    for (const tag of [locale, "en"]) {
        for (const currencyDisplay of ["symbol", "narrowSymbol"] as const) {
            const symbol = createMoneyFormatter({
                currency,
                locale: tag,
                currencyDisplay,
                functionName: "parseMoney",
            })
                .formatToParts(1)
                .find((part) => part.type === "currency");
            marks.add(normalizeMark(symbol?.value ?? ""));
        }
    }
    for (const [mark, currencies] of Object.entries(currencyMarks)) {
        if (currencies.includes(currency)) marks.add(mark);
    }

    return marks;
}

/** A mark without spaces, dots or direction marks. */
function normalizeMark(mark: string): string {
    return mark.replace(directionMarks, "").replace(/[\s.]/g, "");
}

/** The number of `text`, and what stands on each side of it without signs. */
function splitWritten(text: string): WrittenType {
    const bare = text.replace(directionMarks, "");
    const start = bare.search(/\p{Nd}/u);
    const tail = /[^\p{Nd}]*$/u.exec(bare)![0];
    const end = bare.length - tail.length;

    return {
        before: bare.slice(0, start).replace(signs, " ").trim(),
        number: bare.slice(start, end),
        after: tail.replace(signs, " ").trimEnd(),
    };
}

/**
 * Whether every currency mark around the number is one of `currency`, so that
 * only a suffix such as `K` is left beside them.
 */
function isWrittenIn(
    { before, number, after }: WrittenType,
    currency: string,
    marks: Set<string>,
    locale: string,
): boolean {
    const isMark = (word: string): boolean => {
        const mark = normalizeMark(word);

        return (
            mark === "" || marks.has(mark) || mark.toUpperCase() === currency
        );
    };
    const areMarks = (side: string): boolean =>
        isMark(side) || side.split(/\s+/).every(isMark);

    // The escudo of Cape Verde may write `$` for the decimal sign.
    if (number.includes("$") && currency !== "CVE") return false;
    if (!areMarks(before)) return false;
    if (areMarks(after)) return true;

    // A mark may follow a suffix with no space, as in `1.2M€`.
    const suffix = after
        .trim()
        .split(/\s+/)
        .map((word) => (isMark(word) ? "" : removeMark(word, isMark)))
        .join(" ")
        .trim();

    // A `K` that `parseCurrency` does not count as a thousand is the kyat.
    return (
        parseCurrency({ text: `1${after}`, locale }) !== 1 &&
        (suffix === "MM" ||
            (parseCompactNumber({ text: `1 ${suffix}`, locale }) ?? 0) > 1)
    );
}

/** `word` without the longest mark at its end. */
function removeMark(word: string, isMark: (text: string) => boolean): string {
    for (let start = 1; start < word.length; start += 1) {
        if (isMark(word.slice(start))) return word.slice(0, start);
    }

    return word;
}

/**
 * Whether `value` has every digit of the written number. A suffix only moves
 * the decimal point, so digits are lost only when the number has too many.
 */
function keepsEveryDigit(number: string, value: number): boolean {
    const written = [...number.matchAll(/\p{Nd}/gu)]
        .map(([digit]) => readDigit(digit))
        .join("");
    const read = String(Math.abs(value)).replace(/e.*$/, "").replace(".", "");
    const trim = (digits: string): string =>
        digits.replace(/^0+/, "").replace(/0+$/, "");

    return trim(written) === trim(read);
}

/** The value of a decimal digit of any script. */
function readDigit(digit: string): number {
    let zero = digit.codePointAt(0)!;
    // Each script has its ten digits in a row, starting at its zero.
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1))) zero -= 1;

    return (digit.codePointAt(0)! - zero) % 10;
}
