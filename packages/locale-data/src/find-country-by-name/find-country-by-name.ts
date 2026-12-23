import { COUNTRIES } from "../data/countries.data.js";
import { countryAliases } from "../data/country-aliases.data.js";
import type { CountryType } from "../get-country/get-country.type.js";
import { toNameKey } from "../utils/name-key.util.js";

let countryByName: Map<string, CountryType> | undefined;

/**
 * Returns the country whose English or everyday name matches.
 *
 * Case, accents and punctuation do not count, `&` reads as "and", "St" as
 * "Saint" and a leading "the" is ignored. Everyday names such as "USA", "U.K.",
 * "South Korea", "Turkey", "Czech Republic" and "Ivory Coast" are known, and
 * the short names of ISO 3166-1 such as "Palestine, State of". Most official
 * long names, such as "Republic of India", are not. The whole name must match;
 * part of a name and a code give `undefined`, apart from the codes people use
 * as names, such as "USA".
 *
 * @example
 * findCountryByName("usa")?.alpha2 // "US"
 * findCountryByName("South Korea")?.alpha2 // "KR"
 * findCountryByName("Cote d'Ivoire")?.alpha2 // "CI"
 * findCountryByName("Europe") // undefined
 * @see {@link getCountry} Looks a country up by a code.
 * @see {@link findSubdivisionByName} Finds a state or province by name.
 */
export function findCountryByName(name: string): CountryType | undefined {
    return readNames().get(toNameKey(name));
}

/** The countries by the key of each of their names, built on the first call. */
function readNames(): Map<string, CountryType> {
    countryByName ??= new Map(
        COUNTRIES.flatMap((country) =>
            [
                country.name,
                ...(countryAliases[country.alpha2]?.split("|") ?? []),
            ].map((name): [string, CountryType] => [toNameKey(name), country]),
        ),
    );

    return countryByName;
}
