import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { mod97 } from "../utils/checksum.util.js";

/**
 * Reports whether text is a Legal Entity Identifier.
 *
 * The compact form is 20 characters: 18 digits or letters, then 2 check
 * digits. Letters are compared without ASCII case. The ISO 7064 MOD 97-10
 * check used by IBAN must give 1. Spaces, a failed check, a wrong length
 * and empty text give `false`. Nothing throws and no input is mutated.
 *
 * @example
 * isLei("HWUPKR0MPOU8FGXBT394") // true
 * isLei("INR2EJN1ERAN0W5ZP974") // true
 * isLei("hwupkr0mpou8fgxbt394") // true
 * isLei("HWUPKR0MPOU8FGXBT395") // false
 * @see {@link isIban} Uses the same MOD 97-10 check.
 * @see {@link isIsin} Checks an ISIN.
 * @see {@link isCusip} Checks a CUSIP.
 * @see {@link isSedol} Checks a SEDOL.
 */
export function isLei(text: string): boolean {
    const compact = toAsciiUpperCase(text);
    if (!isLeiShape(compact)) return false;

    return mod97(compact) === 1;
}

/** Whether `compact` is 18 alphanumerics and 2 digits. */
function isLeiShape(compact: string): boolean {
    if (compact.length !== 20) return false;

    for (let index = 0; index < 18; index += 1) {
        const code = compact.charCodeAt(index);
        if (!isAsciiLetter(code) && !isAsciiDigit(code)) return false;
    }

    return (
        isAsciiDigit(compact.charCodeAt(18)) &&
        isAsciiDigit(compact.charCodeAt(19))
    );
}

/** Whether `code` is `A-Z`. */
function isAsciiLetter(code: number): boolean {
    return code >= 65 && code <= 90;
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
