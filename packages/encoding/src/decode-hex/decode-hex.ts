import { decodeHexText } from "../utils/encoding.util.js";

/**
 * Decodes hexadecimal text to text.
 *
 * Digits may be uppercase or lowercase. An odd length, a non-hex digit, or
 * bytes that are not UTF-8 give `undefined`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * decodeHex("6869") // "hi"
 * decodeHex("41") // "A"
 * decodeHex("zz") // undefined
 * @see {@link encodeHex} Writes lowercase hexadecimal.
 * @see {@link decodeBase64} Decodes Base64.
 */
export function decodeHex(text: string): string | undefined {
    return decodeHexText(text);
}
