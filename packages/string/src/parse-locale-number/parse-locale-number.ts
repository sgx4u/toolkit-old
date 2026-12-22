import { readLocale } from "../utils/locale.util.js";
import type { ParseLocaleNumberArgumentsType } from "./parse-locale-number.type.js";

/** Locale-independent digits, separators and signs. */
const independentRules: NumberRulesType = {
    digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    group: ",",
    decimal: ".",
    minus: "-",
    plus: "+",
};

type NumberRulesType = {
    digits: string[];
    group: string;
    decimal: string;
    minus: string;
    plus: string;
};

/**
 * Reads a number written for `locale`.
 *
 * Digits, the group separator, the decimal separator and the minus sign
 * come from `Intl.NumberFormat(locale).formatToParts`, so `de` reads
 * `1.234,56`, `fr` reads its narrow no-break space groups, and `ar-EG`
 * reads Arabic-Indic digits. A plain space is also accepted when the
 * group separator is space-like. Groups may be left out. A leading `+`,
 * `-` or the locale minus sign is read. Bidi marks that
 * `Intl.NumberFormat(locale).formatToParts` writes as `literal` parts,
 * such as U+200E and U+061C, may appear and are skipped, so every
 * `format` output of a decimal number is read. A group separator after
 * the decimal separator, a group separator that is not between two
 * digits, two decimal separators, or leading or trailing junk returns
 * `undefined`. A malformed locale falls back to the
 * locale-independent rules: ASCII digits, `,` groups, a `.` decimal
 * separator and a `-` minus sign. Nothing throws and no input is mutated.
 *
 * @example
 * parseLocaleNumber({ text: "1,234.5", locale: "en" }) // 1234.5
 * parseLocaleNumber({ text: "1.234,56", locale: "de" }) // 1234.56
 * parseLocaleNumber({ text: "12a", locale: "en" }) // undefined
 * @see {@link extractNumbers} Finds numbers written with English separators.
 */
export function parseLocaleNumber({
    text,
    locale,
}: ParseLocaleNumberArgumentsType): number | undefined {
    const rules = readNumberRules(locale);
    return readLocalizedNumber(text, rules);
}

/** Number rules of `locale`, or the locale-independent rules. */
function readNumberRules(locale: string): NumberRulesType {
    const tags = readLocale(locale);
    if (tags === undefined) return independentRules;

    try {
        const formatter = new Intl.NumberFormat(tags);
        const digits = readDigits(formatter);
        const grouped = formatter.formatToParts(-1234567.8);
        const group =
            grouped.find((part) => part.type === "group")?.value ??
            independentRules.group;
        const decimal =
            grouped.find((part) => part.type === "decimal")?.value ??
            independentRules.decimal;
        const minus =
            grouped.find((part) => part.type === "minusSign")?.value ??
            independentRules.minus;
        const plus =
            formatter.formatToParts(1).find((part) => part.type === "plusSign")
                ?.value ?? "+";

        return { digits, group, decimal, minus, plus };
    } catch {
        return independentRules;
    }
}

/** The ten digits of `formatter`, from 0 to 9. */
function readDigits(formatter: Intl.NumberFormat): string[] {
    const digits: string[] = [];
    for (let digit = 0; digit <= 9; digit += 1) {
        const parts = formatter.formatToParts(digit);
        const integer = parts.find((part) => part.type === "integer")?.value;
        digits.push(integer ?? String(digit));
    }

    return digits;
}

/** Reads `text` with `rules`, or `undefined` when it is not a number. */
function readLocalizedNumber(
    text: string,
    rules: NumberRulesType,
): number | undefined {
    if (text.length === 0) return undefined;

    let index = skipBidiMarks(text, 0);
    let sign = 1;
    if (startsWithAt(text, index, rules.plus) || text.charAt(index) === "+") {
        index += startsWithAt(text, index, rules.plus) ? rules.plus.length : 1;
    } else if (
        startsWithAt(text, index, rules.minus) ||
        text.charAt(index) === "-"
    ) {
        sign = -1;
        index += startsWithAt(text, index, rules.minus)
            ? rules.minus.length
            : 1;
    }
    index = skipBidiMarks(text, index);

    let integer = "";
    let fraction = "";
    let seenDecimal = false;
    let seenDigit = false;
    let afterGroup = false;
    while (index < text.length) {
        index = skipBidiMarks(text, index);
        if (index >= text.length) break;
        if (!seenDecimal && isGroupSeparator(text, index, rules)) {
            if (integer === "" || afterGroup) return undefined;
            afterGroup = true;
            index += groupLength(text, index, rules);
            continue;
        }
        if (!seenDecimal && startsWithAt(text, index, rules.decimal)) {
            if (afterGroup) return undefined;
            seenDecimal = true;
            index += rules.decimal.length;
            continue;
        }
        const digit = readDigit(text, index, rules.digits);
        if (digit === undefined) return undefined;
        seenDigit = true;
        afterGroup = false;
        if (seenDecimal) fraction += digit.value;
        else integer += digit.value;
        index += digit.length;
    }

    if (!seenDigit || afterGroup) return undefined;
    if (seenDecimal && fraction.length === 0) return undefined;
    const written = `${sign < 0 ? "-" : ""}${integer === "" ? "0" : integer}${
        seenDecimal ? `.${fraction}` : ""
    }`;
    const value = Number(written);

    return Number.isFinite(value) ? value : undefined;
}

/** Index after any bidi marks at `start`. */
function skipBidiMarks(text: string, start: number): number {
    let index = start;
    while (index < text.length && isBidiMark(text.charAt(index))) {
        index += 1;
    }

    return index;
}

/** Whether `character` is a bidi mark that `formatToParts` may write. */
function isBidiMark(character: string): boolean {
    const code = character.charCodeAt(0);
    return (
        code === 0x061c ||
        code === 0x200e ||
        code === 0x200f ||
        (code >= 0x202a && code <= 0x202e) ||
        (code >= 0x2066 && code <= 0x2069)
    );
}

/** Whether a group separator starts at `index`. */
function isGroupSeparator(
    text: string,
    index: number,
    rules: NumberRulesType,
): boolean {
    if (startsWithAt(text, index, rules.group)) return true;
    if (!isSpaceLike(rules.group)) return false;

    return text.charAt(index) === " ";
}

/** Length of the group separator at `index`. */
function groupLength(
    text: string,
    index: number,
    rules: NumberRulesType,
): number {
    if (startsWithAt(text, index, rules.group)) return rules.group.length;

    return 1;
}

/** Whether `separator` is a space-like group separator. */
function isSpaceLike(separator: string): boolean {
    if (separator.length === 0) return false;
    const code = separator.charCodeAt(0);
    return (
        code === 0x20 ||
        code === 0xa0 ||
        code === 0x202f ||
        code === 0x2009 ||
        separator.trim() === ""
    );
}

/** One digit at `index`, or `undefined`. */
function readDigit(
    text: string,
    index: number,
    digits: readonly string[],
): { value: string; length: number } | undefined {
    for (let digit = 0; digit < digits.length; digit += 1) {
        const written = digits[digit] as string;
        if (written.length > 0 && text.startsWith(written, index)) {
            return { value: String(digit), length: written.length };
        }
    }

    return undefined;
}

/** Whether `search` starts at `index` in `text`. */
function startsWithAt(text: string, index: number, search: string): boolean {
    return search.length > 0 && text.startsWith(search, index);
}
