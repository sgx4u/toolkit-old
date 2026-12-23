import type { ParseLocaleNumberArgumentsType } from "./parse-locale-number.type.js";
import {
    independentRules,
    readLocalizedNumber,
    readNumberRules,
} from "../utils/locale-number.util.js";

/**
 * Reads a number written for `locale`.
 *
 * Digits, the group separator, the decimal separator and the minus sign
 * come from `Intl.NumberFormat(locale).formatToParts`, so `de` reads
 * `1.234,56`, `fr` reads its narrow no-break space groups, and `ar-EG`
 * reads Arabic-Indic digits. A plain space is also accepted when the
 * group separator is space-like, and either apostrophe when it is one. Groups
 * may be left out. When they are written, the last has three digits and those
 * before it have three, or two as in `12,34,567`, so a decimal comma such as
 * `1,50` is refused and not read as 150. A leading `+`,
 * `-` or the locale minus sign is read. Bidi marks that
 * `Intl.NumberFormat(locale).formatToParts` writes as `literal` parts,
 * such as U+200E and U+061C, may appear and are skipped, so what `format`
 * writes for a decimal number is read where the locale groups digits in
 * those sizes. A group separator after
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
 * parseLocaleNumber({ text: "1,50", locale: "en" }) // undefined
 * @see {@link extractNumbers} Finds numbers written with English separators.
 */
export function parseLocaleNumber({
    text,
    locale,
}: ParseLocaleNumberArgumentsType): number | undefined {
    const rules = readNumberRules(locale) ?? independentRules;
    return readLocalizedNumber(text, rules);
}
