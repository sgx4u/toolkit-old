import {
    vatCountryRules,
    type VatChecksumType,
    type VatCountryRuleType,
} from "../data/vat-countries.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { readTextArguments } from "../utils/arguments.util.js";
import type { IsVatArgumentsType } from "./is-vat.type.js";

const rulesByCode = /* @__PURE__ */ new Map<string, VatCountryRuleType>(
    /* @__PURE__ */ vatCountryRules.map((rule) => [rule.code, rule]),
);

/**
 * Reports whether text is a VAT number for a known prefix.
 *
 * The call takes the text itself or one arguments object. The country is the
 * first two letters, unless `country` is passed. Spaces, dots, and hyphens
 * are ignored. Belgium, the United Kingdom's nine-digit form, and the
 * Netherlands are checked with a checksum. Every other EU prefix and the
 * `XI` Northern Ireland prefix are pattern checks. Greece is `EL`; `GR` is
 * an unknown prefix. An unknown prefix, an unknown `country`, empty text and
 * a failed checksum give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isVat("DE123456789") // true
 * isVat("BE0428759497") // true
 * isVat({ text: "0428759497", country: "BE" }) // true
 * isVat("GR123456789") // false
 * @see {@link listVatCountries} Lists the VAT prefixes this check knows.
 * @see {@link isPostalCode} Checks one postal code.
 */
export function isVat(input: string | IsVatArgumentsType): boolean {
    const { text, country } = readTextArguments<IsVatArgumentsType>(input);

    return matchesVat({
        text,
        country: country === undefined ? undefined : toAsciiUpperCase(country),
    });
}

/** Whether `text` matches `country` or its own prefix. */
function matchesVat({
    text,
    country,
}: {
    text: string;
    country: string | undefined;
}): boolean {
    const normalized = toAsciiUpperCase(stripVatSeparators(text));
    const split = splitVat({ normalized, country });
    if (split === undefined) return false;
    if (!split.rule.body.test(split.body)) return false;

    return passesVatChecksum({ kind: split.rule.checksum, body: split.body });
}

/** Removes spaces, dots and hyphens. Other characters stay. */
function stripVatSeparators(text: string): string {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index);
        if (code === 32 || code === 46 || code === 45) continue;

        compact += text.charAt(index);
    }

    return compact;
}

/** A prefix and the body that follows it. */
type VatPartsType = {
    rule: VatCountryRuleType;
    body: string;
};

/**
 * Splits a normalized VAT number into a prefix and a body, or `undefined`
 * when the prefix is not known.
 */
function splitVat({
    normalized,
    country,
}: {
    normalized: string;
    country: string | undefined;
}): VatPartsType | undefined {
    if (country !== undefined) {
        const rule = rulesByCode.get(country);
        if (rule === undefined) return undefined;

        const body = normalized.startsWith(country)
            ? normalized.slice(country.length)
            : normalized;
        return { rule, body };
    }

    const code = normalized.slice(0, 2);
    const rule = rulesByCode.get(code);
    if (rule === undefined) return undefined;

    return { rule, body: normalized.slice(2) };
}

/**
 * Runs the checksum for `kind`.
 *
 * Pattern-only countries return `true` once the shape has matched. The
 * United Kingdom checksum runs only for a nine-digit body.
 */
function passesVatChecksum({
    kind,
    body,
}: {
    kind: VatChecksumType;
    body: string;
}): boolean {
    if (kind === "be") return passesBelgium(body);
    if (kind === "gb") {
        return body.length === 9 ? passesUnitedKingdom(body) : true;
    }

    if (kind === "nl") return passesNetherlands(body);

    return true;
}

/**
 * Belgium: `97 - (first eight digits mod 97)` equals the last two digits.
 *
 * A nine-digit body is padded with a leading zero.
 */
function passesBelgium(body: string): boolean {
    const digits = body.length === 9 ? `0${body}` : body;
    const expected = 97 - (Number(digits.slice(0, 8)) % 97);
    return Number(digits.slice(8)) === expected;
}

/**
 * United Kingdom nine-digit modulus 97 check.
 *
 * The first seven digits are weighted 8, 7, 6, 5, 4, 3, 2 and added to the
 * last two digits. The total is divisible by 97, or leaves 42 for numbers
 * issued since 2009, whose check adds 55.
 */
function passesUnitedKingdom(digits: string): boolean {
    const weights = [8, 7, 6, 5, 4, 3, 2];
    let total = Number(digits.slice(7, 9));
    for (const [index, weight] of weights.entries()) {
        total += Number(digits.charAt(index)) * weight;
    }

    return total % 97 === 0 || total % 97 === 42;
}

/**
 * Netherlands: the modulus 11 check, or the modulus 97 check that sole
 * proprietors' numbers use since 2020.
 *
 * Modulus 11 weights the first eight digits 9 through 2, and the remainder
 * is the ninth digit. Modulus 97 reads `NL` and the body as one number with
 * `A` as 10 through `Z` as 35, and leaves 1.
 */
function passesNetherlands(body: string): boolean {
    const weights = [9, 8, 7, 6, 5, 4, 3, 2];
    let total = 0;
    for (const [index, weight] of weights.entries()) {
        total += Number(body.charAt(index)) * weight;
    }

    if (total % 11 === Number(body.charAt(8))) return true;

    const head = Number(`2321${body.slice(0, 9)}`) % 97;
    return Number(`${String(head)}11${body.slice(10)}`) % 97 === 1;
}
