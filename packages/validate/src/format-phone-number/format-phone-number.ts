import { phoneCallingCodes } from "../data/phone-number.data.js";
import {
    phoneFormatByCountry,
    phoneFormatByNonGeographicCode,
    type PhoneFormatPlanType,
    type PhoneFormatRuleType,
} from "../data/phone-number-format.data.js";
import {
    parsePhoneNumber,
    type ParsedPhoneNumberType,
} from "../utils/phone-number.util.js";
import type { FormatPhoneNumberArgumentsType } from "./format-phone-number.type.js";

/**
 * Writes a telephone number in E.164, international or national form.
 *
 * It reads what `isPhoneNumber` accepts, with the same optional `country`.
 * Store the `"e164"` form, which is `+` and the digits, and show one of the
 * other two. They group the digits as libphonenumber does for the country of
 * the number, which can be another country than `country` when the text has a
 * calling code. The `"national"` form has the prefix people dial inside the
 * country, such as the `0` in `020 7946 0958`. An extension is not read.
 *
 * @returns The written number, or `undefined` when `isPhoneNumber` does not accept the text.
 * @example
 * formatPhoneNumber({ text: "2015550123", country: "US", format: "national" }) // "(201) 555-0123"
 * formatPhoneNumber({ text: "2015550123", country: "US", format: "international" }) // "+1 201 555 0123"
 * formatPhoneNumber({ text: "020 7946 0958", country: "GB", format: "e164" }) // "+442079460958"
 * formatPhoneNumber({ text: "+44 20 7946 0958", format: "national" }) // "020 7946 0958"
 * formatPhoneNumber({ text: "123", country: "US", format: "e164" }) // undefined
 * @see {@link isPhoneNumber} Reports whether the text is accepted.
 * @see {@link isE164} Checks the E.164 form.
 */
export function formatPhoneNumber(
    formatPhoneNumberArguments: FormatPhoneNumberArgumentsType,
): string | undefined {
    const { text, country, format } = formatPhoneNumberArguments;
    const number = parsePhoneNumber(text, country);
    if (number === undefined) return undefined;

    const { callingCode, national } = number;
    if (format === "e164") return `+${callingCode}${national}`;

    const plan = findFormatPlan(number);
    const rule = plan?.formats.find((candidate) =>
        isRuleFor({ rule: candidate, national }),
    );
    const isInternational = format === "international";
    const grouped =
        rule === undefined
            ? national
            : national.replace(
                  new RegExp(rule.pattern),
                  isInternational
                      ? (rule.intlFormat ?? rule.format)
                      : addNationalPrefix({
                            format: rule.format,
                            prefixRule: rule.npRule ?? plan?.npRule,
                        }),
              );

    return isInternational
        ? `+${callingCode} ${grouped.replace(/[\s\-./()[\]]+/g, " ").trim()}`
        : grouped;
}

/**
 * The format rules of a number. A small country that shares its calling code
 * and has no rules of its own uses those of the main country of that code.
 */
function findFormatPlan({
    callingCode,
    region,
}: ParsedPhoneNumberType): PhoneFormatPlanType | undefined {
    if (region === undefined) {
        return phoneFormatByNonGeographicCode[callingCode];
    }

    const own = phoneFormatByCountry[region];
    if (own !== undefined && own.formats.length > 0) return own;

    return phoneFormatByCountry[phoneCallingCodes[callingCode]?.[0] ?? region];
}

/** Whether a rule is for numbers with this start and length. */
function isRuleFor({
    rule: { leading = "", pattern },
    national,
}: {
    rule: PhoneFormatRuleType;
    national: string;
}): boolean {
    return (
        new RegExp(`^(?:${leading})`).test(national) &&
        new RegExp(`^(?:${pattern})$`).test(national)
    );
}

/**
 * Puts the national prefix at the first group, as a rule such as `0$1` or
 * `($1)` says. The `$1` of the rule stands for the first group of the format,
 * which can be `$2`.
 */
function addNationalPrefix({
    format,
    prefixRule,
}: {
    format: string;
    prefixRule: string | undefined;
}): string {
    return prefixRule === undefined
        ? format
        : format.replace(/(\$\d)/, prefixRule);
}
