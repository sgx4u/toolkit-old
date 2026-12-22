import { writeRomanNumeral } from "../utils/roman.util.js";
import type { ToRomanNumeralArgumentsType } from "./to-roman-numeral.type.js";

/**
 * Writes an integer from 1 to 3999 as a Roman numeral.
 *
 * The call takes the number itself or one arguments object. The result is
 * uppercase standard subtractive form, so `4` is `"IV"`. A value outside
 * 1 to 3999, or one that is not an integer, gives `undefined`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * toRomanNumeral(4) // "IV"
 * toRomanNumeral(1994) // "MCMXCIV"
 * toRomanNumeral({ number: 9 }) // "IX"
 * toRomanNumeral(0) // undefined
 * @see {@link fromRomanNumeral} Reads a standard Roman numeral.
 */
export function toRomanNumeral(
    input: number | ToRomanNumeralArgumentsType,
): string | undefined {
    const value = typeof input === "number" ? input : input.number;
    if (!Number.isInteger(value) || value < 1 || value > 3999) {
        return undefined;
    }

    return writeRomanNumeral(value);
}
