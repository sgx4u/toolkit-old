import { toAsciiUpperCase } from "../utils/ascii-case.util.js";

/**
 * Reports whether text is a CUSIP.
 *
 * The compact form is 9 characters: 8 of digits, letters, `*`, `@` or
 * `#`, then a check digit. Letters are compared without ASCII case. The
 * CUSIP check doubles every second value, adds the decimal digits of a
 * product above 9, and chooses the digit that makes the sum a multiple
 * of 10. A failed check, a wrong length, a space and empty text give
 * `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isCusip("037833100") // true
 * isCusip("594918104") // true
 * isCusip("02079K305") // true
 * isCusip("037833101") // false
 * @see {@link isIsin} Checks an ISIN.
 * @see {@link isSedol} Checks a SEDOL.
 * @see {@link isLei} Checks a Legal Entity Identifier.
 */
export function isCusip(text: string): boolean {
    const compact = toAsciiUpperCase(text);
    if (!isCusipShape(compact)) return false;

    return passesCusip(compact);
}

/** Whether `compact` is 8 CUSIP characters and a digit. */
function isCusipShape(compact: string): boolean {
    if (compact.length !== 9) return false;

    for (let index = 0; index < 8; index += 1) {
        if (cusipValue(compact.charCodeAt(index)) === undefined) return false;
    }

    return isAsciiDigit(compact.charCodeAt(8));
}

/** Whether the CUSIP check digit matches. */
function passesCusip(compact: string): boolean {
    let sum = 0;
    for (let index = 0; index < 8; index += 1) {
        let value = cusipValue(compact.charCodeAt(index)) as number;
        if (index % 2 === 1) value *= 2;
        sum += Math.trunc(value / 10) + (value % 10);
    }

    const check = (10 - (sum % 10)) % 10;
    return check === compact.charCodeAt(8) - 48;
}

/** The CUSIP value of one character, or `undefined` when it is not allowed. */
function cusipValue(code: number): number | undefined {
    if (code >= 48 && code <= 57) return code - 48;
    if (code >= 65 && code <= 90) return code - 55;
    if (code === 42) return 36;
    if (code === 64) return 37;
    if (code === 35) return 38;

    return undefined;
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
