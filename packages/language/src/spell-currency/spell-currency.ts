import { spellNumber } from "../spell-number/spell-number.js";
import type { SpellCurrencyArgumentsType } from "./spell-currency.type.js";

/** One unit and many units, for the major unit and then the minor one. */
type UnitNamesType = [string, string, string, string];

const dollar: UnitNamesType = ["dollar", "dollars", "cent", "cents"];

const unitNames: ReadonlyMap<string, UnitNamesType> = new Map([
    ["USD", dollar],
    ["AUD", dollar],
    ["CAD", dollar],
    ["SGD", dollar],
    ["EUR", ["euro", "euros", "cent", "cents"]],
    ["GBP", ["pound", "pounds", "penny", "pence"]],
    ["INR", ["rupee", "rupees", "paisa", "paise"]],
    ["JPY", ["yen", "yen", "sen", "sen"]],
    ["CNY", ["yuan", "yuan", "fen", "fen"]],
    ["CHF", ["franc", "francs", "centime", "centimes"]],
    ["AED", ["dirham", "dirhams", "fils", "fils"]],
]);

/**
 * Writes an amount of money in English words.
 *
 * The amount is rounded to the minor unit of the currency, such as two
 * decimals for `USD` and none for `JPY`. `USD`, `AUD`, `CAD`, `SGD`, `EUR`,
 * `GBP`, `INR`, `JPY`, `CNY`, `CHF` and `AED` have unit names; another code is
 * written as it is, with `minor unit` for its fraction. A code that is not
 * three letters, `NaN` and an amount past the safe integer range give
 * `undefined`. Nothing throws and no input is mutated.
 *
 * @example
 * spellCurrency({ amount: 1.01, currency: "USD" })
 * // "one dollar and one cent"
 * spellCurrency({ amount: 250000, currency: "INR", system: "indian" })
 * // "two lakh fifty thousand rupees"
 * spellCurrency({ amount: -2.5, currency: "GBP" })
 * // "minus two pounds and fifty pence"
 * spellCurrency({ amount: 5, currency: "SEK" }) // "five SEK"
 * spellCurrency({ amount: 5, currency: "dollars" }) // undefined
 * @see {@link spellNumber} Writes a number in words.
 */
export function spellCurrency({
    amount,
    currency,
    system = "international",
}: SpellCurrencyArgumentsType): string | undefined {
    const code = currency.toUpperCase();
    if (!/^[A-Z]{3}$/.test(code)) return undefined;
    if (!(Math.abs(amount) <= Number.MAX_SAFE_INTEGER)) return undefined;

    const fixed = Math.abs(amount).toFixed(countMinorDigits(code));
    const [whole = "0", fraction = "0"] = fixed.split(".");
    const major = BigInt(whole);
    const minor = BigInt(fraction);
    const [one, many, minorOne, minorMany] = unitNames.get(code) ?? [
        code,
        code,
        "minor unit",
        "minor units",
    ];

    let words = `${spellNumber({ count: major, system })} ${major === 1n ? one : many}`;
    if (minor > 0n) {
        const name = minor === 1n ? minorOne : minorMany;
        words = `${words} and ${spellNumber(minor)} ${name}`;
    }
    const isNegative = amount < 0 && (major > 0n || minor > 0n);

    return isNegative ? `minus ${words}` : words;
}

/** The decimal places `Intl` shows for the currency. */
function countMinorDigits(code: string): number {
    const format = new Intl.NumberFormat("en", {
        style: "currency",
        currency: code,
    });

    return format.resolvedOptions().maximumFractionDigits ?? 2;
}
