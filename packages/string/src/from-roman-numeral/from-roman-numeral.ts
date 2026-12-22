import { readRomanNumeral } from "../utils/roman.util.js";

/**
 * Reads a standard Roman numeral as an integer from 1 to 3999.
 *
 * Any letter case is accepted. Only the standard subtractive form is
 * read, so `IIII` and `IC` give `undefined`. Empty text and any other
 * text give `undefined`. Nothing throws and no input is mutated.
 *
 * @example
 * fromRomanNumeral("IV") // 4
 * fromRomanNumeral("mcmxciv") // 1994
 * fromRomanNumeral("IIII") // undefined
 * @see {@link toRomanNumeral} Writes a Roman numeral.
 */
export function fromRomanNumeral(text: string): number | undefined {
    return readRomanNumeral(text);
}
