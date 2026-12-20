import { isHexText } from "../utils/encoding.util.js";

/**
 * Reports whether the text is hexadecimal digits with no `0x` prefix.
 *
 * Empty text gives `false`. Digits are case-insensitive. Nothing throws
 * and no input is mutated.
 *
 * @example
 * isHexadecimal("deadBEEF") // true
 * isHexadecimal("") // false
 * isHexadecimal("0x1") // false
 * @see {@link isHexColor} Checks a hexadecimal color, with an optional `#`.
 * @see {@link isHash} Checks a digest of a given algorithm.
 * @see {@link isMongoObjectId} Checks a 24-digit hexadecimal identifier.
 * @see {@link isBase32} Checks RFC 4648 Base32 text.
 * @see {@link isMacAddress} Checks a 48-bit MAC address.
 */
export function isHexadecimal(text: string): boolean {
    return isHexText(text);
}
