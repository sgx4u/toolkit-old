import type { ParseCurrencyArgumentsType } from "./parse-currency.type.js";
import {
    independentRules,
    type NumberRulesType,
    readNumberRules,
} from "../utils/locale-number.util.js";
import { readCompactMultiplier } from "../utils/compact-number.util.js";
import { multiplyDecimals } from "../utils/decimal.util.js";
import { parseLocaleNumber } from "../parse-locale-number/parse-locale-number.js";

/** Invisible marks that set the direction of text. */
const directionMarks = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** A short currency symbol, code or word, such as `€`, `US$` or `Rs.`. */
const currencyMark = /^[\p{L}\p{M}\p{Sc}.]{0,5}$/u;

/** A suffix that a currency follows with no space. */
const attachedSuffix =
    /^(?:[\p{L}\p{M}.]+(?=[€¥₩₹₽])|(?:[KkMBT]|Mn|Bn|Cr)(?=[A-Z]{3}$)|[万億亿兆만억조](?=\p{L}))/u;

/**
 * Reads an amount of money.
 *
 * The digits and separators are those of the locale. One currency mark of up to
 * five characters may stand on each side, such as `$`, `US$`, `Rs.` or `EUR`;
 * which currency it names is not checked. A minus sign, or parentheses around
 * the amount, make it negative. A suffix after the number that
 * {@link parseCompactNumber} reads, such as `M`, `lakh` or `Cr`, is part of the
 * amount. A capital `K` after a space is a currency mark, the sign of the Myanmar
 * kyat. Text that is not such an amount gives `undefined`.
 *
 * @example
 * parseCurrency("$1,234.50") // 1234.5
 * parseCurrency("($20)") // -20
 * parseCurrency("$1.2M") // 1200000
 * parseCurrency({ text: "1.234,50 €", locale: "de" }) // 1234.5
 * @see {@link parseCompactNumber} Reads a short number without a currency.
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

    const amount = splitAmount(body, rules, locale);
    if (amount === undefined) return undefined;

    const written = parseLocaleNumber({ text: amount.number, locale });
    if (written === undefined) return undefined;

    const value = multiplyDecimals(written, amount.multiplier);
    if (value === undefined) return undefined;

    const negative = amount.negative || enclosed;

    return negative ? -value : value;
}

/**
 * The number in `text`, its sign and what its suffix multiplies by, when only
 * currency marks surround it.
 */
function splitAmount(
    text: string,
    rules: NumberRulesType,
    locale: string,
): { number: string; negative: boolean; multiplier: number } | undefined {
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

    const suffix = splitSuffix(characters.slice(end).join(""), locale);
    let signs = 0;
    let negative = false;
    for (const side of [characters.slice(0, start).join(""), suffix.rest]) {
        let mark = side.replace(/\s/g, "");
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

    return {
        number: characters.slice(start, end).join(""),
        negative,
        multiplier: suffix.multiplier,
    };
}

/** A compact suffix at the start of `tail`, and the text that follows it. */
function splitSuffix(
    tail: string,
    locale: string,
): { multiplier: number; rest: string } {
    const none = { multiplier: 1, rest: tail };
    const trimmed = tail.trim();
    if (trimmed.length > 40 || !/^\p{L}/u.test(trimmed)) return none;
    // A `K` that stands apart is the sign of the Myanmar kyat.
    if (/^\s/.test(tail) && /^K(?!\p{L})/u.test(trimmed)) return none;

    const words = trimmed.split(/\s+/);
    // A suffix of several words, such as `lakh crore`, is tried first.
    for (let count = words.length; count > 0; count -= 1) {
        const multiplier = readCompactMultiplier(
            words.slice(0, count).join(" "),
            locale,
        );
        if (multiplier !== undefined) {
            return { multiplier, rest: words.slice(count).join(" ") };
        }
    }
    // A currency may follow with no space, as in `1.2M€`, `5MUSD` or `3万円`.
    const attached = attachedSuffix.exec(trimmed)?.[0] ?? "";
    const multiplier = readCompactMultiplier(attached, locale);

    return multiplier === undefined
        ? none
        : { multiplier, rest: trimmed.slice(attached.length) };
}
