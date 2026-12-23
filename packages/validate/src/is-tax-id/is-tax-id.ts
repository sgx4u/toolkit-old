import { taxIdRulesByCountry } from "../data/tax-id.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { matchesIdRules } from "../utils/id-rule.util.js";
import type { IsTaxIdArgumentsType } from "./is-tax-id.type.js";

/**
 * Reports whether text is a tax identification number for `country`.
 *
 * `country` is required, so the call takes one arguments object. Personal
 * and business tax numbers of that country are accepted, including India's
 * PAN. The check digit is verified for a kind of number that has one, and
 * only the shape for the others. A German Steuernummer has no check digit
 * that holds in every state, so with `DE` any 10, 11 or 13 digits of its
 * shape pass, a mistyped Steuer-ID among them; `isNationalId` accepts only
 * the Steuer-ID and verifies it. Spaces and common punctuation allowed by the
 * country rule are ignored. An unknown country, empty text and a number that
 * fits no kind give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isTaxId({ text: "AAPPV8261K", country: "IN" }) // true
 * isTaxId({ text: "36574261809", country: "DE" }) // true
 * isTaxId({ text: "AAPPV82611", country: "IN" }) // false
 * @see {@link listTaxIdCountries} Lists the countries this check knows.
 * @see {@link isNationalId} Checks a national identity number.
 * @see {@link isVat} Checks a VAT number with its prefix.
 */
export function isTaxId({ text, country }: IsTaxIdArgumentsType): boolean {
    return matchesIdRules(taxIdRulesByCountry[toAsciiUpperCase(country)], text);
}
