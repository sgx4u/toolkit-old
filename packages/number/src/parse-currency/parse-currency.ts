import type { ParseCurrencyArgumentsType } from "./parse-currency.type.js";
import {
    independentRules,
    type NumberRulesType,
    readNumberRules,
} from "../utils/locale-number.util.js";
import { parseLocaleNumber } from "../parse-locale-number/parse-locale-number.js";

/** Invisible marks that set the direction of text. */
const directionMarks = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** A short currency symbol, code or word, such as `€`, `US$` or `Rs.`. */
const currencyMark = /^[\p{L}\p{M}\p{Sc}.]{0,5}$/u;

/**
 * Reads an amount of money.
 *
 * The digits and separators are those of the locale. One currency mark of up to
 * five characters may stand on each side, such as `$`, `US$`, `Rs.` or `EUR`;
 * which currency it names is not checked. A minus sign, or parentheses around
 * the amount, make it negative. Text that is not such an amount gives
 * `undefined`.
 *
 * @example
 * parseCurrency("$1,234.50") // 1234.5
 * parseCurrency("($20)") // -20
 * parseCurrency({ text: "1.234,50 €", locale: "de" }) // 1234.5
 * @see {@link getCurrencySymbol} The symbol of a currency in a locale.
 */
export function parseCurrency(
    input: string | ParseCurrencyArgumentsType,
): number | undefined {
    const { text, locale = "en" } =
        typeof input === "string" ? { text: input } : input;
    const rules = readNumberRules(locale) ?? independentRules;
    let body = text.replace(directionMarks, "").trim();
    const enclosed = body.startsWith("(") && body.endsWith(")");
    if (enclosed) body = body.slice(1, -1).trim();

    const amount = splitAmount(body, rules);
    if (amount === undefined) return undefined;

    const value = parseLocaleNumber({ text: amount.number, locale });
    if (value === undefined) return undefined;

    const negative = amount.negative || enclosed;

    return negative ? -value : value;
}

/** The number in `text` and its sign, when only currency marks surround it. */
function splitAmount(
    text: string,
    rules: NumberRulesType,
): { number: string; negative: boolean } | undefined {
    const characters = [...text];
    const isDigit = (character: string): boolean => /\p{Nd}/u.test(character);
    let start = characters.findIndex(isDigit);
    if (start < 0) return undefined;

    const end =
        characters.length - [...characters].reverse().findIndex(isDigit);
    // `.5` starts with its decimal sign, but the dot of `Rs.5` ends a word.
    if (
        characters[start - 1] === rules.decimal &&
        !/\p{L}/u.test(characters[start - 2] ?? "")
    ) {
        start -= 1;
    }

    let signs = 0;
    let negative = false;
    for (const side of [characters.slice(0, start), characters.slice(end)]) {
        let mark = side.join("").replace(/\s/g, "");
        for (const sign of [
            rules.minus.replace(directionMarks, ""),
            "-",
            "−",
            "+",
        ]) {
            if (!mark.includes(sign)) continue;
            mark = mark.replace(sign, "");
            signs += 1;
            negative = sign !== "+";
        }
        if (!currencyMark.test(mark)) return undefined;
    }
    if (signs > 1) return undefined;

    return { number: characters.slice(start, end).join(""), negative };
}
