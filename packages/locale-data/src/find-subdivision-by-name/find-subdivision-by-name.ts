import { subdivisionAliases } from "../data/subdivision-aliases.data.js";
import { getSubdivisions } from "../get-subdivisions/get-subdivisions.js";
import type { SubdivisionType } from "../get-subdivisions/get-subdivisions.type.js";
import { toNameKeys } from "../utils/name-key.util.js";
import type { FindSubdivisionByNameArgumentsType } from "./find-subdivision-by-name.type.js";

/**
 * Returns the state or province of a country that a name or short code means.
 *
 * It is for addresses that hold "california" or "CA" where a service needs
 * `US-CA`. A name is the English one of the data, or one of a few short and
 * everyday names such as "Washington DC" or "Karaganda". Case, accents and
 * punctuation do not count, and an apostrophe may be typed either way or left
 * out. When no name matches, the text is read as the
 * code, with or without the country in front. Of two parts with one name, the
 * one of the higher level wins. Text that matches nothing gives `undefined`.
 *
 * @example
 * findSubdivisionByName({ country: "US", name: "california" })?.code // "US-CA"
 * findSubdivisionByName({ country: "US", name: "CA" })?.code // "US-CA"
 * findSubdivisionByName({ country: "BR", name: "Sao Paulo" })?.code // "BR-SP"
 * findSubdivisionByName({ country: "US", name: "Washington D.C." })?.code // "US-DC"
 * findSubdivisionByName({ country: "US", name: "Calif." }) // undefined
 * @see {@link getSubdivision} Looks one up by its full code.
 * @see {@link findCountryByName} Finds a country by name.
 */
export function findSubdivisionByName(
    findSubdivisionByNameArguments: FindSubdivisionByNameArgumentsType,
): SubdivisionType | undefined {
    const { country, name } = findSubdivisionByNameArguments;
    const keys = toNameKeys(name);
    if (keys.includes("")) return undefined;
    const subdivisions = getSubdivisions(country);
    const named = subdivisions.filter((subdivision) =>
        isNamed(subdivision, keys),
    );
    const match =
        named.find((subdivision) => subdivision.parent === undefined) ??
        named[0];

    return (
        match ??
        subdivisions.find((subdivision) => isCodeOf(subdivision, name.trim()))
    );
}

/** Whether the name or another name of the part has one of the keys. */
function isNamed(
    { code, name }: SubdivisionType,
    keys: readonly string[],
): boolean {
    return [name, ...(subdivisionAliases[code] ?? [])]
        .flatMap(toNameKeys)
        .some((key) => keys.includes(key));
}

/** Whether `text` is the code of the part, with or without its country. */
function isCodeOf({ code, country }: SubdivisionType, text: string): boolean {
    const wanted = text.toLowerCase();

    return [code, code.slice(country.length + 1)].some(
        (candidate) => candidate.toLowerCase() === wanted,
    );
}
