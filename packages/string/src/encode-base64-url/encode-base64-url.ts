import { encodeBase64Bytes, encodeUtf8 } from "../utils/encoding.util.js";

/**
 * Encodes text as URL-safe Base64 without padding.
 *
 * The text is encoded as UTF-8 first. The alphabet uses `-` and `_`.
 * Nothing throws and no input is mutated.
 *
 * @example
 * encodeBase64Url("hi") // "aGk"
 * encodeBase64Url("a") // "YQ"
 * encodeBase64Url("") // ""
 * @see {@link decodeBase64Url} Reverses this encoding.
 * @see {@link encodeBase64} Encodes with the standard alphabet.
 */
export function encodeBase64Url(text: string): string {
    return encodeBase64Bytes({ bytes: encodeUtf8(text), urlSafe: true });
}
