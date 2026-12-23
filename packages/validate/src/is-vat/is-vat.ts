import {
    vatCountryRules,
    type VatCountryRuleType,
} from "../data/vat-countries.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { readTextArguments } from "../utils/arguments.util.js";
import { matchesIdRules } from "../utils/id-rule.util.js";
import type { IsVatArgumentsType } from "./is-vat.type.js";

const rulesByCode = /* @__PURE__ */ new Map<string, VatCountryRuleType>(
    /* @__PURE__ */ vatCountryRules.map((rule) => [rule.code, rule]),
);

/**
 * Reports whether text is a VAT number for a known prefix.
 *
 * The call takes the text itself or one arguments object. The country is the
 * first two letters, unless `country` is passed. Spaces, dots and hyphens are
 * ignored, and so are the other separators `isTaxId` allows for that
 * country, such as the `/` of a German number. Full-width and Arabic digits
 * are read as digits. The prefixes are those of the EU member states, `GB`, `XI` for
 * Northern Ireland, `CH` and `NO`. Greece is `EL`; `GR` is an unknown prefix.
 * The number passes the rule `isTaxId` has for it, with its check digits, so
 * the two agree. A Swiss number ends in `MWST`, `TVA`, `IVA` or `TPV` and a
 * Norwegian one in `MVA`. A number that passes is well formed; only the tax
 * office knows whether it is registered. An unknown prefix, an unknown
 * `country`, empty text and a failed check give `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * isVat("DE136695976") // true
 * isVat("DE136695977") // false
 * isVat("DE136/695976") // true
 * isVat("CHE-116.281.710 MWST") // true
 * isVat("NO923609016MVA") // true
 * isVat({ text: "0428759497", country: "BE" }) // true
 * isVat("GR123456789") // false
 * @see {@link listVatCountries} Lists the VAT prefixes this check knows.
 * @see {@link isTaxId} Checks a tax identification number.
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

    const { code, rule, lead = code } = split.rule;

    return matchesIdRules([rule], `${lead}${split.body}`);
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
