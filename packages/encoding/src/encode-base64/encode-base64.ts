import { encodeBase64Bytes, encodeUtf8 } from "../utils/encoding.util.js";

/**
 * Encodes text as standard Base64.
 *
 * The text is encoded as UTF-8 first. The result uses `+` and `/` and
 * includes `=` padding. Nothing throws and no input is mutated.
 *
 * @example
 * encodeBase64("hi") // "aGk="
 * encodeBase64("a") // "YQ=="
 * encodeBase64("") // ""
 * @see {@link decodeBase64} Reverses this encoding.
 * @see {@link encodeBase64Url} Encodes with the URL-safe alphabet.
 * @see {@link encodeHex} Encodes as hexadecimal.
 */
export function encodeBase64(text: string): string {
    return encodeBase64Bytes({ bytes: encodeUtf8(text), urlSafe: false });
}
