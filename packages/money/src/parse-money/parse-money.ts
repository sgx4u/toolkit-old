import type { MoneyType } from "../types/money.type.js";
import { parseCurrency } from "@sgx4u/number-toolkit";
import type { ParseMoneyArgumentsType } from "./parse-money.type.js";
import { readRatio } from "../utils/decimal.util.js";
import { assertCurrencyCode } from "../utils/money.util.js";
import { getCurrencyExponent } from "../get-currency-exponent/get-currency-exponent.js";

/**
 * Largest amount read from text, in minor units. A number holds every digit up
 * to here.
 */
const maximumAmount = 10n ** 15n;

/** Longest text read. */
const maximumLength = 100;

/**
 * Reads an amount written for a locale into a money value of a currency you
 * name.
 *
 * The text is read as `parseCurrency` of `@sgx4u/number-toolkit` reads it: the
 * digits and separators of the locale, with or without a currency mark, and a
 * minus sign or parentheses for a negative amount. The mark is not compared
 * with `currency`. Text that is not such an amount, has more decimals than the
 * currency, is above 10^15 minor units or is longer than 100 characters gives
 * `undefined`; nothing is rounded.
 *
 * @throws {@link RangeError} When `currency` is not three letters.
 * @example
 * parseMoney({ text: "$1,234.50", currency: "USD" }) // { amount: 123450, currency: "USD" }
 * parseMoney({ text: "1.234,50 €", currency: "EUR", locale: "de" }) // { amount: 123450, currency: "EUR" }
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
    if (text.length > maximumLength) return undefined;

    const value = parseCurrency({ text, locale });
    const ratio = value === undefined ? undefined : readRatio(value);
    if (ratio === undefined) return undefined;

    const code = currency.toUpperCase();
    const scaled = ratio.numerator * 10n ** BigInt(getCurrencyExponent(code));
    const amount = scaled / ratio.denominator;
    if (scaled % ratio.denominator !== 0n) return undefined;
    if (amount > maximumAmount || amount < -maximumAmount) return undefined;

    return { amount: Number(amount), currency: code };
}
