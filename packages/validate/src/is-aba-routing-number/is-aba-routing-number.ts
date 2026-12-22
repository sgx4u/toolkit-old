import { isAsciiDigits } from "../utils/checksum.util.js";

/**
 * Reports whether text is an ABA routing number.
 *
 * The form is nine digits. The first two digits are a Federal Reserve
 * prefix: `00` through `12`, `21` through `32`, `61` through `72`, or
 * `80`. The checksum weights the digits 3, 7, 1 repeating, and the sum
 * is divisible by 10. Spaces and hyphens are rejected. A prefix outside
 * those ranges, a failed checksum and empty text give `false`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * isAbaRoutingNumber("021000021") // true
 * isAbaRoutingNumber("011000015") // true
 * isAbaRoutingNumber("021000022") // false
 * @see {@link isIban} Checks an international bank account number.
 * @see {@link isBankCode} Checks a national bank code, including a US ABA number.
 */
export function isAbaRoutingNumber(text: string): boolean {
    if (text.length !== 9 || !isAsciiDigits(text)) return false;
    if (!isAbaPrefix(text)) return false;

    return passesAbaChecksum(text);
}

/** Whether the first two digits are a published ABA prefix. */
function isAbaPrefix(digits: string): boolean {
    const prefix = Number(digits.slice(0, 2));
    if (prefix <= 12) return true;
    if (prefix >= 21 && prefix <= 32) return true;
    if (prefix >= 61 && prefix <= 72) return true;

    return prefix === 80;
}

/** Whether `digits` passes the ABA 3-7-1 checksum. */
function passesAbaChecksum(digits: string): boolean {
    const weights = [3, 7, 1, 3, 7, 1, 3, 7, 1];
    let sum = 0;
    for (const [index, weight] of weights.entries()) {
        sum += (digits.charCodeAt(index) - 48) * weight;
    }

    return sum % 10 === 0;
}
