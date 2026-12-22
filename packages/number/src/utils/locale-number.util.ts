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

/** Number rules of `locale`, or `undefined` when the tag is malformed. */
export function readNumberRules(locale: string): NumberRulesType | undefined {
    try {
        const formatter = new Intl.NumberFormat(locale);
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
