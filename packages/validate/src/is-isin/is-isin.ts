import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { passesLuhn } from "../utils/checksum.util.js";

/**
 * Reports whether text is an ISIN.
 *
 * The compact form is 12 characters: a two-letter country prefix, a
 * nine-character alphanumeric identifier and a check digit. Spaces are
 * ignored. Letters expand to digits `A` = 10 through `Z` = 35, and the
 * result must pass Luhn. The prefix is checked as two letters, not
 * against a country table, so `XS` is accepted. A failed check digit
 * and empty text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isIsin("US0378331005") // true
 * isIsin("AU0000XVGZA3") // true
 * isIsin("US0378331004") // false
 * @see {@link isIsbn} Checks an ISBN.
 * @see {@link isEan} Checks an EAN.
 * @see {@link isCusip} Checks a CUSIP.
 * @see {@link isSedol} Checks a SEDOL.
 * @see {@link isLei} Checks a Legal Entity Identifier.
 */
export function isIsin(text: string): boolean {
    const compact = toAsciiUpperCase(stripSpaces(text));
    if (!isIsinShape(compact)) return false;

    return passesLuhn(expandLetters(compact));
}

/** Removes plain spaces. Other characters stay. */
function stripSpaces(text: string): string {
    let compact = "";
    for (let index = 0; index < text.length; index += 1) {
        if (text.charCodeAt(index) === 32) continue;

        compact += text.charAt(index);
    }

    return compact;
}

/** Whether `compact` is two letters, nine alphanumerics and a digit. */
function isIsinShape(compact: string): boolean {
    if (compact.length !== 12) return false;
    if (!isAsciiLetter(compact.charCodeAt(0))) return false;
    if (!isAsciiLetter(compact.charCodeAt(1))) return false;

    for (let index = 2; index < 11; index += 1) {
        const code = compact.charCodeAt(index);
        if (!isAsciiLetter(code) && !isAsciiDigit(code)) return false;
    }

    return isAsciiDigit(compact.charCodeAt(11));
}

/** Expands letters to two digits so Luhn can read the ISIN. */
function expandLetters(compact: string): string {
    let digits = "";
    for (let index = 0; index < compact.length; index += 1) {
        const code = compact.charCodeAt(index);
        if (code >= 65 && code <= 90) {
            digits += String(code - 55);
            continue;
        }

        digits += compact.charAt(index);
    }

    return digits;
}

/** Whether `code` is `A-Z`. */
function isAsciiLetter(code: number): boolean {
    return code >= 65 && code <= 90;
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
