import { nationalIdRulesByCountry } from "../data/national-id.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { matchesIdRules } from "../utils/id-rule.util.js";
import type { IsNationalIdArgumentsType } from "./is-national-id.type.js";

/**
 * Reports whether text is a national identity number for `country`.
 *
 * `country` is required, so the call takes one arguments object. India's
 * Aadhaar is accepted when the Verhoeff check digit matches. For a country
 * whose numbers have no check digit only the shape is checked. Spaces and
 * common punctuation allowed by the country rule are ignored. An unknown
 * country, empty text and a failed check digit give `false`. Nothing throws
 * and no input is mutated.
 *
 * @example
 * isNationalId({ text: "234123412346", country: "IN" }) // true
 * isNationalId({ text: "123", country: "IN" }) // false
 * @see {@link listNationalIdCountries} Lists the countries this check knows.
 * @see {@link isTaxId} Checks a tax identification number.
 */
export function isNationalId({
    text,
    country,
}: IsNationalIdArgumentsType): boolean {
    return matchesIdRules(
        nationalIdRulesByCountry[toAsciiUpperCase(country)],
        text,
    );
}
