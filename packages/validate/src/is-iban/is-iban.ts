import { toAsciiUpperCase } from "../utils/ascii-case.util.js";
import { mod97 } from "../utils/checksum.util.js";

/**
 * IBAN length by ISO 3166-1 alpha-2 country code, including the country code.
 *
 * The checksum is the same for every country. The length is what changes.
 */
const ibanLengthByCountry: Readonly<Record<string, number>> = {
    AD: 24,
    AE: 23,
    AL: 28,
    AT: 20,
    AZ: 28,
    BA: 20,
    BE: 16,
    BG: 22,
    BH: 22,
    BI: 27,
    BR: 29,
    BY: 28,
    CH: 21,
    CR: 22,
    CY: 28,
    CZ: 24,
    DE: 22,
    DJ: 27,
    DK: 18,
    DO: 28,
    EE: 20,
    EG: 29,
    ES: 24,
    FI: 18,
    FK: 18,
    FO: 18,
    FR: 27,
    GB: 22,
    GE: 22,
    GI: 23,
    GL: 18,
    GR: 27,
    GT: 28,
    HN: 28,
    HR: 21,
    HU: 28,
    IE: 22,
    IL: 23,
    IQ: 23,
    IS: 26,
    IT: 27,
    JO: 30,
    KW: 30,
    KZ: 20,
    LB: 28,
    LC: 32,
    LI: 21,
    LT: 20,
    LU: 20,
    LV: 21,
    LY: 25,
    MC: 27,
    MD: 24,
    ME: 22,
    MK: 19,
    MN: 20,
    MR: 27,
    MT: 31,
    MU: 30,
    NI: 28,
    NL: 18,
    NO: 15,
    OM: 23,
    PK: 24,
    PL: 28,
    PS: 29,
    PT: 25,
    QA: 29,
    RO: 24,
    RS: 22,
    RU: 33,
    SA: 24,
    SC: 31,
    SD: 18,
    SE: 24,
    SI: 19,
    SK: 24,
    SM: 27,
    SO: 23,
    ST: 25,
    SV: 28,
    TL: 23,
    TN: 24,
    TR: 26,
    UA: 29,
    VA: 22,
    VG: 24,
    XK: 20,
    YE: 30,
};

/**
 * Reports whether text is an IBAN.
 *
 * Only plain spaces (U+0020) are removed and letters are compared without
 * ASCII case. The country code must be in the length table and the compact
 * text must have that length. An unknown country, a wrong length, a failed
 * checksum, check digits `00`, `01` or `99`, which are never issued, and
 * empty text give `false`. Tabs, hyphens and other whitespace
 * make the value invalid. The rearranged body must have a mod-97 remainder
 * of 1. Nothing throws and no input is mutated.
 *
 * @example
 * isIban("GB82 WEST 1234 5698 7654 32") // true
 * isIban("DE89370400440532013000") // true
 * isIban("GB82 WEST 1234 5698 7654 33") // false
 * @see {@link isBic} Checks a bank identifier code.
 * @see {@link isAbaRoutingNumber} Checks an ABA routing number.
 * @see {@link isBankCode} Checks a national bank code.
 * @see {@link isLei} Uses the same MOD 97-10 check.
 */
export function isIban(text: string): boolean {
    const compact = toAsciiUpperCase(stripSpaces(text));
    if (!isIbanShape(compact)) return false;

    const country = compact.slice(0, 2);
    const expectedLength = ibanLengthByCountry[country];
    if (expectedLength === undefined || compact.length !== expectedLength) {
        return false;
    }

    const checkDigits = compact.slice(2, 4);
    if (checkDigits < "02" || checkDigits > "98") return false;

    const rearranged = compact.slice(4) + compact.slice(0, 4);
    return mod97(rearranged) === 1;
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

/** Whether `compact` is two letters, two digits and then letters or digits. */
function isIbanShape(compact: string): boolean {
    if (compact.length < 5) return false;
    if (!isAsciiLetter(compact.charCodeAt(0))) return false;
    if (!isAsciiLetter(compact.charCodeAt(1))) return false;
    if (!isAsciiDigit(compact.charCodeAt(2))) return false;
    if (!isAsciiDigit(compact.charCodeAt(3))) return false;

    for (let index = 4; index < compact.length; index += 1) {
        const code = compact.charCodeAt(index);
        if (!isAsciiLetter(code) && !isAsciiDigit(code)) return false;
    }

    return true;
}

/** Whether `code` is `A-Z`. */
function isAsciiLetter(code: number): boolean {
    return code >= 65 && code <= 90;
}

/** Whether `code` is `0-9`. */
function isAsciiDigit(code: number): boolean {
    return code >= 48 && code <= 57;
}
