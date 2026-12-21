import { taxIdRulesByCountry } from "../data/tax-id.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { matchesIdRules } from "../utils/id-rule.util.js";
import type { IsTaxIdArgumentsType } from "./is-tax-id.type.js";

/**
 * Reports whether text is a tax identification number for `country`.
 *
 * `country` is required, so the call takes one arguments object. Personal
 * and business tax numbers of that country are accepted, including India's
 * PAN. The check digit is verified where the country has one; otherwise only
 * the shape is, so any ten digits pass as a German Steuernummer. Spaces and
 * common punctuation allowed by the country rule are ignored. An unknown
 * country, empty text and a failed check digit give `false`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * isTaxId({ text: "AAPPV8261K", country: "IN" }) // true
 * isTaxId({ text: "36574261809", country: "DE" }) // true
 * isTaxId({ text: "AAPPV82611", country: "IN" }) // false
 * @see {@link listTaxIdCountries} Lists the countries this check knows.
 * @see {@link isNationalId} Checks a national identity number.
 * @see {@link isVat} Checks a VAT number.
 */
export function isTaxId({ text, country }: IsTaxIdArgumentsType): boolean {
    return matchesIdRules(taxIdRulesByCountry[toAsciiUpperCase(country)], text);
}
