import { postalCodePatternByCountry } from "../data/postal-code-patterns.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import type { IsPostalCodeArgumentsType } from "./is-postal-code.type.js";

/**
 * Reports whether text matches the postal-code shape for `country`.
 *
 * `country` is required, so the call takes one arguments object. The
 * patterns are practical shapes, not a complete official database. The value
 * is tested as given: a space matches only where the pattern allows one.
 * An unknown country, empty text and a shape that does not match give
 * `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isPostalCode({ text: "560001", country: "IN" }) // true
 * isPostalCode({ text: "90210", country: "US" }) // true
 * isPostalCode({ text: "SW1A 1AA", country: "GB" }) // true
 * isPostalCode({ text: "12", country: "US" }) // false
 * @see {@link listPostalCodeCountries} Lists the countries this check knows.
 * @see {@link isVat} Checks one VAT number.
 */
export function isPostalCode({
    text,
    country,
}: IsPostalCodeArgumentsType): boolean {
    const pattern = postalCodePatternByCountry[toAsciiUpperCase(country)];
    if (pattern === undefined) return false;

    return pattern.test(text);
}
