import { toAsciiUpperCase } from "../utils/ascii-case.util.js";

const sedolWeights: readonly number[] = [1, 3, 1, 7, 3, 9];

/**
 * Reports whether text is a SEDOL.
 *
 * The compact form is 7 characters: 6 of digits and consonants, then a
 * check digit. Vowels are not allowed. Letters are compared without ASCII
 * case. The London Stock Exchange weights 1, 3, 1, 7, 3 and 9 are applied
 * to the first six characters, and the check digit is the digit that
 * makes the sum a multiple of 10. A failed check, a wrong length, a space
 * and empty text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isSedol("2046251") // true
 * isSedol("2588173") // true
 * isSedol("BH4HKS3") // true
 * isSedol("2046252") // false
 * @see {@link isIsin} Checks an ISIN.
 * @see {@link isCusip} Checks a CUSIP.
 * @see {@link isLei} Checks a Legal Entity Identifier.
 */
export function isSedol(text: string): boolean {
    const compact = toAsciiUpperCase(text);
    if (!isSedolShape(compact)) return false;

    return passesSedol(compact);
}

/** Whether `compact` is 6 SEDOL characters and a digit. */
function isSedolShape(compact: string): boolean {
    if (compact.length !== 7) return false;

    for (let index = 0; index < 6; index += 1) {
        if (sedolValue(compact.charCodeAt(index)) === undefined) return false;
    }

    return isAsciiDigit(compact.charCodeAt(6));
}

/** Whether the SEDOL check digit matches. */
function passesSedol(compact: string): boolean {
    let sum = 0;
    for (let index = 0; index < 6; index += 1) {
        const value = sedolValue(compact.charCodeAt(index)) as number;
        sum += value * (sedolWeights[index] as number);
    }

    const check = (10 - (sum % 10)) % 10;
    return check === compact.charCodeAt(6) - 48;
}

/** The SEDOL value of one character, or `undefined` when it is not allowed. */
function sedolValue(code: number): number | undefined {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 90 && !isVowel(code)) return code - 55;

    return undefined;
}

/** Whether `code` is `A`, `E`, `I`, `O` or `U`. */
function isVowel(code: number): boolean {
    return (
        code === 65 || code === 69 || code === 73 || code === 79 || code === 85
    );
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
