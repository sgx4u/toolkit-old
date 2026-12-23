/** How a locale writes a number. */
export type NumberRulesType = {
    digits: string[];
    group: string;
    decimal: string;
    minus: string;
    plus: string;
};

/** Locale-independent digits, separators and signs. */
export const independentRules: NumberRulesType = {
    digits: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    group: ",",
    decimal: ".",
    minus: "-",
    plus: "+",
};

/**
 * Number rules of `locale`, or `undefined` when the tag is malformed. With a
 * `currency` they are the rules for amounts of it, which some locales write
 * with other separators than plain numbers.
 */
export function readNumberRules(
    locale: string,
    currency?: string,
): NumberRulesType | undefined {
    try {
        // One decimal place, so the decimal sign shows for every currency.
        const formatter = new Intl.NumberFormat(
            locale,
            currency === undefined
                ? {}
                : {
                      style: "currency",
                      currency,
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                  },
        );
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
        return undefined;
    }
}

/** The percent sign of `locale`, or `%` when the tag is malformed. */
export function readPercentSign(locale: string): string {
    try {
        const formatter = new Intl.NumberFormat(locale, { style: "percent" });
        const parts = formatter.formatToParts(0.5);

        return parts.find((part) => part.type === "percentSign")?.value ?? "%";
    } catch {
        return "%";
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
export function readLocalizedNumber(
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
    const groupEnds: number[] = [];
    while (index < text.length) {
        index = skipBidiMarks(text, index);
        if (index >= text.length) break;
        if (!seenDecimal && isGroupSeparator(text, index, rules)) {
            if (integer === "" || afterGroup) return undefined;
            afterGroup = true;
            groupEnds.push(integer.length);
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
    if (!isGroupedWell(integer, groupEnds)) return undefined;
    const written = `${sign < 0 ? "-" : ""}${integer === "" ? "0" : integer}${
        seenDecimal ? `.${fraction}` : ""
    }`;
    const value = Number(written);

    return Number.isFinite(value) ? value : undefined;
}

/**
 * Whether the groups of `integer`, which end at `groupEnds`, have the sizes a
 * locale writes.
 */
function isGroupedWell(integer: string, groupEnds: number[]): boolean {
    const first = groupEnds[0];
    if (first === undefined) return true;

    const sizes = groupEnds.map(
        (end, index) => (groupEnds[index + 1] ?? integer.length) - end,
    );
    if (sizes.pop() !== 3 || integer.startsWith("0")) return false;

    return (
        (first <= 3 && sizes.every((size) => size === 3)) ||
        (first <= 2 && sizes.every((size) => size === 2))
    );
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
    // Swiss text uses the straight and the curly apostrophe alike.
    if (rules.group === "'" || rules.group === "’") {
        return text.charAt(index) === "'" || text.charAt(index) === "’";
    }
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
