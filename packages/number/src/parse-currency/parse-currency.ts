import type { ParseCurrencyArgumentsType } from "./parse-currency.type.js";
import {
    independentRules,
    type NumberRulesType,
    readLocalizedNumber,
    readNumberRules,
} from "../utils/locale-number.util.js";
import { commonCurrencyMarks } from "../constants/currency-marks.constant.js";
import { readCompactMultiplier } from "../utils/compact-number.util.js";
import { multiplyDecimals } from "../utils/decimal.util.js";

/**
 * Invisible marks that set the direction of text, and the zero-width space that
 * stands for the escudo of Cape Verde.
 */
const directionMarks = /[\u061C\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** A short currency symbol, code or word, such as `€`, `US$` or `Rs.`. */
const currencyMark = /^[\p{L}\p{M}\p{Sc}./]{0,5}$/u;

/** Nothing, or currency signs alone. */
const signsOnly = /^[\p{Sc}.]*$/u;

/**
 * The symbols `Intl` writes for currencies, each with the first currency that
 * takes it, per locale read so far.
 */
const localeSymbols = new Map<string, Map<string, string>>();

/** The most locales whose symbols are kept. */
const maximumCachedLocales = 100;

/** A suffix that a currency follows with no space. */
const attachedSuffix =
    /^(?:[\p{L}\p{M}.]+(?=[€¥₩₹₽])|(?:MM|Mn|Bn|Cr|[KkM])(?=\p{Sc})|(?:thousand|lakhs?|lacs?|million|crores?|billion|trillion|[bmt]n)(?=[$£])|(?:MM|Mn|Bn|Cr|[KkMBT])(?=[A-Z]{3}$)|[万億亿兆만억조](?=\p{L}))/u;

/**
 * Reads an amount of money.
 *
 * The digits are those of the locale, and the separators are the ones it writes
 * money with, which in places such as `en-DE` and `fr-CH` differ from those of
 * plain numbers. An amount that only the plain separators can read is read with
 * them. Where the money separators read a decimal and the plain ones read a
 * group, such as `€1.234` in `en-BE`, and the currency does not have three
 * decimals, the result is `undefined`. A currency mark may stand
 * on each side, such as `$`, `US$`, `Rs.` or `EUR`: a currency sign, a currency
 * code, or a symbol that `Intl` writes in the locale or in English, of up to
 * five characters. Which currency it names is not checked. A minus sign, or
 * parentheses around the amount, make it negative. A suffix after the number
 * that {@link parseCompactNumber} reads, such as `M`, `lakh` or `Cr`, is part of
 * the amount, and so is `MM` for a million. A capital `KM` is the Bosnian mark.
 * A capital `K` after a space is the Myanmar kyat when no other mark stands
 * beside the amount and the locale writes the kyat as a `K` after the number,
 * as `de` and `my` do; elsewhere, as in `en`, it is a thousand. Text that is not such an amount gives `undefined`, and so
 * do letters that are neither a suffix nor a currency, such as `$5 mil`, where
 * the amount could otherwise come out too small.
 *
 * @example
 * parseCurrency("$1,234.50") // 1234.5
 * parseCurrency("($20)") // -20
 * parseCurrency("$1.2M") // 1200000
 * parseCurrency("$5 mil") // undefined
 * parseCurrency("500 K") // 500000
 * parseCurrency({ text: "500 K", locale: "de" }) // 500
 * parseCurrency({ text: "1.234,50 €", locale: "de" }) // 1234.5
 * parseCurrency({ text: "JP¥1,235", locale: "en-DE" }) // 1235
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

    const written = readAmount(amount, rules, locale);
    if (written === undefined) return undefined;

    const value = multiplyDecimals(written, amount.multiplier);
    if (value === undefined) return undefined;

    const negative = amount.negative || enclosed;

    return negative ? -value : value;
}

/** The number of an amount and what surrounds it. */
type AmountType = {
    number: string;
    negative: boolean;
    multiplier: number;
    marks: string[];
};

/**
 * The number in `text`, its sign, its currency marks and what its suffix
 * multiplies by, when only those surround it.
 */
function splitAmount(
    text: string,
    rules: NumberRulesType,
    locale: string,
): AmountType | undefined {
    const characters = [...text];
    const isDigit = (character: string): boolean => /\p{Nd}/u.test(character);
    let start = characters.findIndex(isDigit);
    if (start < 0) return undefined;

    const end =
        characters.length - [...characters].reverse().findIndex(isDigit);
    // `.5` starts with its decimal sign, but the dot of `Rs.5` or `B/.5` ends a
    // symbol.
    if (
        (characters[start - 1] === rules.decimal ||
            characters[start - 1] === ".") &&
        !/[\p{L}/]/u.test(characters[start - 2] ?? "")
    ) {
        start -= 1;
    }

    const before = characters.slice(0, start).join("");
    const suffix = splitSuffix(
        characters.slice(end).join(""),
        /[\p{L}\p{Sc}]/u.test(before),
        locale,
    );
    let signs = 0;
    let negative = false;
    let isMarkedBefore = false;
    const marks: string[] = [];
    for (const [position, side] of [before, suffix.rest].entries()) {
        let spaced = side;
        for (const sign of [
            rules.minus.replace(directionMarks, ""),
            "-",
            "−",
            "+",
        ]) {
            if (!spaced.includes(sign)) continue;
            spaced = spaced.replace(sign, "");
            signs += 1;
            negative = sign !== "+";
        }
        const mark = spaced.replace(/\s/g, "");
        if (!currencyMark.test(mark)) return undefined;
        // Beside a currency before the number, letters after it are only a
        // currency when they are a code, so `US$ 2G` is not read as 2.
        const isKnown =
            position === 1 && isMarkedBefore
                ? signsOnly.test(mark) ||
                  isCurrencyCode(mark) ||
                  (/\p{Sc}/u.test(mark) && isCurrencyMark(mark, locale))
                : isCurrencyMark(mark, locale) ||
                  spaced
                      .trim()
                      .split(/\s+/)
                      .every((word) => isCurrencyMark(word, locale));
        if (!isKnown) return undefined;
        isMarkedBefore = mark !== "";
        marks.push(mark);
    }
    if (signs > 1) return undefined;

    return {
        number: characters.slice(start, end).join(""),
        negative,
        multiplier: suffix.multiplier,
        marks,
    };
}

/**
 * The number of `amount`, read with the separators `locale` writes its currency
 * with, or else with those of plain numbers.
 */
function readAmount(
    { number, multiplier, marks }: AmountType,
    plainRules: NumberRulesType,
    locale: string,
): number | undefined {
    const currency = findCurrency(number, marks, locale);
    const moneyRules = readNumberRules(locale, currency) ?? independentRules;
    const money = readLocalizedNumber(number, moneyRules);
    const plain = readLocalizedNumber(number, plainRules);
    if (money === undefined) return plain;
    // `€1.234` may be a group or three decimals: refuse rather than guess.
    const isAmbiguous =
        multiplier === 1 &&
        money !== 0 &&
        plain === multiplyDecimals(money, 1000) &&
        readFractionDigits(currency) < 3;

    return isAmbiguous ? undefined : money;
}

/**
 * The code of the currency whose separators an amount takes. Only the euro, the
 * Cape Verdean escudo and the currencies with three decimals are told apart;
 * the others are written alike, so they count as the US dollar.
 */
function findCurrency(number: string, marks: string[], locale: string): string {
    // The escudo of Cape Verde may stand where the decimal sign does.
    if (/\p{Nd}\$\p{Nd}/u.test(number)) return "CVE";

    for (const mark of marks) {
        if (mark === "") continue;
        if (isCurrencyCode(mark)) return mark.toUpperCase();
        if (/^(?:€|euros?)$/i.test(mark)) return "EUR";
        const currency = readSymbols(locale).get(mark.replaceAll(".", ""));
        if (currency !== undefined && readFractionDigits(currency) === 3) {
            return currency;
        }
    }

    return "USD";
}

/** How many decimal places amounts of `currency` have. */
function readFractionDigits(currency: string): number {
    const formatter = new Intl.NumberFormat("en", {
        style: "currency",
        currency,
    });

    return formatter.resolvedOptions().maximumFractionDigits ?? 2;
}

/** A compact suffix at the start of `tail`, and the text that follows it. */
function splitSuffix(
    tail: string,
    isMarkedBefore: boolean,
    locale: string,
): { multiplier: number; rest: string } {
    const none = { multiplier: 1, rest: tail };
    const trimmed = tail.trim();
    if (trimmed.length > 40 || !/^\p{L}/u.test(trimmed)) return none;
    // A `K` that stands apart, with no other mark, may be the Myanmar kyat.
    const isLoneK =
        !isMarkedBefore && /^\s/.test(tail) && /^K\.?$/.test(trimmed);
    if (isLoneK && writesKyatAfter(locale)) return none;

    const words = trimmed.split(/\s+/);
    // `KM` is the Bosnian mark, though Catalan writes `kM` for a suffix.
    if (words[0] === "KM") return none;
    // `MM` is a million in finance, and millimetres when written `mm`.
    const [first = "", ...others] = words;
    if (first === "MM") return { multiplier: 1e6, rest: others.join(" ") };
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
    const multiplier =
        attached === "MM" ? 1e6 : readCompactMultiplier(attached, locale);

    return multiplier === undefined
        ? none
        : { multiplier, rest: trimmed.slice(attached.length) };
}

/** Whether `locale` writes the kyat as a `K` after the number. */
function writesKyatAfter(locale: string): boolean {
    return (["symbol", "narrowSymbol"] as const).some((currencyDisplay) => {
        let parts: Intl.NumberFormatPart[];
        try {
            parts = new Intl.NumberFormat(locale, {
                style: "currency",
                currency: "MMK",
                currencyDisplay,
            }).formatToParts(1);
        } catch {
            return false;
        }
        const symbol = parts.findIndex((part) => part.type === "currency");

        return (
            parts[symbol]?.value.replace(directionMarks, "") === "K" &&
            symbol > parts.findIndex((part) => part.type === "integer")
        );
    });
}

/** Whether `mark` is nothing, or a way of writing a currency. */
function isCurrencyMark(mark: string, locale: string): boolean {
    if (signsOnly.test(mark) || isCurrencyCode(mark)) return true;

    const bare = mark.replaceAll(".", "");

    return (
        commonCurrencyMarks.has(bare) ||
        readSymbols("en").has(bare) ||
        readSymbols(locale).has(bare)
    );
}

/** Whether `mark` is the code of a currency, in any letter case. */
function isCurrencyCode(mark: string): boolean {
    return (
        /^[A-Za-z]{3}$/.test(mark) &&
        Intl.supportedValuesOf("currency").includes(mark.toUpperCase())
    );
}

/** The symbols of every currency in `locale`, without dots or spaces. */
function readSymbols(locale: string): Map<string, string> {
    const cached = localeSymbols.get(locale);
    if (cached !== undefined) return cached;

    const symbols = new Map<string, string>();
    for (const currency of Intl.supportedValuesOf("currency")) {
        for (const currencyDisplay of ["symbol", "narrowSymbol"] as const) {
            let parts: Intl.NumberFormatPart[];
            try {
                parts = new Intl.NumberFormat(locale, {
                    style: "currency",
                    currency,
                    currencyDisplay,
                }).formatToParts(1);
            } catch {
                return symbols;
            }
            const symbol = parts.find((part) => part.type === "currency");
            const written = (symbol?.value ?? "")
                .replace(directionMarks, "")
                .replace(/[\s.]/g, "");
            if (!symbols.has(written)) symbols.set(written, currency);
        }
    }
    // Bounded, so locale tags from outside cannot fill the memory.
    if (localeSymbols.size >= maximumCachedLocales) localeSymbols.clear();
    localeSymbols.set(locale, symbols);

    return symbols;
}
