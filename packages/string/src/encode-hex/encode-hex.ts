import { encodeHexText } from "../utils/encoding.util.js";

/**
 * Encodes text as lowercase hexadecimal.
 *
 * The text is encoded as UTF-8 first. Each byte becomes two digits.
 * Nothing throws and no input is mutated.
 *
 * @example
 * encodeHex("A") // "41"
 * encodeHex("hi") // "6869"
 * encodeHex("") // ""
 * @see {@link decodeHex} Reverses this encoding.
 * @see {@link encodeBase64} Encodes as Base64.
 */
export function encodeHex(text: string): string {
    return encodeHexText(text);
}
