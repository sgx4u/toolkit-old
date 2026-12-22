import { licensePlatePatternByCountry } from "../data/license-plate-patterns.data.js";
import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import type { IsLicensePlateArgumentsType } from "./is-license-plate.type.js";

/**
 * Reports whether text matches the license-plate shape for `country`.
 *
 * `country` is required, so the call takes one arguments object. Letters
 * are compared without ASCII case. Spaces and hyphens are accepted only
 * where the country pattern allows them. An unknown country, empty text,
 * surrounding whitespace and a shape that does not match give `false`. Nothing throws and no
 * input is mutated.
 *
 * @example
 * isLicensePlate({ text: "MH 12 AB 1234", country: "IN" }) // true
 * isLicensePlate({ text: "123", country: "IN" }) // false
 * @see {@link listLicensePlateCountries} Lists the countries this check knows.
 */
export function isLicensePlate({
    text,
    country,
}: IsLicensePlateArgumentsType): boolean {
    const pattern = licensePlatePatternByCountry[toAsciiUpperCase(country)];
    if (pattern === undefined) return false;

    return pattern.test(toAsciiUpperCase(text));
}
