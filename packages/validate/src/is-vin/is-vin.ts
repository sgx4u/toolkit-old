import { toAsciiUpperCase } from "../utils/ascii-case.util.js";

const vinWeights = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * Reports whether text is a 17-character vehicle identification number.
 *
 * Letters are read without ASCII case, as `isBic` reads a BIC. The
 * alphabet is digits and letters except `I`, `O` and `Q`. Position 9 is
 * the check digit. The check digit is required when the first character
 * is `1` through `5` (North America) or `L` (China); elsewhere a VIN of
 * the right shape is accepted without that check. Spaces, a wrong
 * length, a forbidden letter, a failed check digit where it is required
 * and empty text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isVin("1HGCM82633A004352") // true
 * isVin("1hgcm82633a004352") // true
 * isVin("1HGCM82633A004353") // false
 * isVin("1HGCM8263IA004352") // false
 * @see {@link isLuhn} Checks a Luhn number, a different check digit.
 */
export function isVin(text: string): boolean {
    if (text.length !== 17) return false;

    const vin = toAsciiUpperCase(text);
    if (!hasVinAlphabet(vin)) return false;
    if (!checkDigitIsRequired(vin.charAt(0))) return true;

    return vin.charAt(8) === vinCheckDigit(vin);
}

/** Whether every character is in the VIN alphabet. */
function hasVinAlphabet(vin: string): boolean {
    for (let index = 0; index < vin.length; index += 1) {
        if (vinValue(vin.charCodeAt(index)) === undefined) return false;
    }

    return true;
}

/** Whether the first character makes the check digit mandatory. */
function checkDigitIsRequired(first: string): boolean {
    return (first >= "1" && first <= "5") || first === "L";
}

/** The check digit 49 CFR 565.15 assigns to `vin`. */
function vinCheckDigit(vin: string): string {
    let sum = 0;
    for (let index = 0; index < 17; index += 1) {
        sum += vinValue(vin.charCodeAt(index))! * vinWeights[index]!;
    }

    const remainder = sum % 11;
    return remainder === 10 ? "X" : String(remainder);
}

/**
 * Transliteration of one VIN character, or `undefined` when the
 * character is not in the alphabet.
 */
function vinValue(code: number): number | undefined {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 72) return code - 64;
    if (code >= 74 && code <= 78) return code - 73;
    if (code === 80) return 7;
    if (code >= 82 && code <= 90) {
        if (code <= 82) return 9;
        return code - 81;
    }

    return undefined;
}
