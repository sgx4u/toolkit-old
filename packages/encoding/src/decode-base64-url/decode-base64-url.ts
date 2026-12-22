import { decodeBase64Bytes, decodeUtf8 } from "../utils/encoding.util.js";

/**
 * Decodes URL-safe Base64 to text.
 *
 * The alphabet uses `-` and `_`. Padding is rejected. A bad alphabet or a
 * result that is not UTF-8 gives `undefined`. Nothing throws and no input
 * is mutated.
 *
 * @example
 * decodeBase64Url("aGk") // "hi"
 * decodeBase64Url("YQ") // "a"
 * decodeBase64Url("YQ==") // undefined
 * @see {@link encodeBase64Url} Writes URL-safe Base64.
 * @see {@link decodeBase64} Decodes the standard alphabet.
 */
export function decodeBase64Url(text: string): string | undefined {
    const bytes = decodeBase64Bytes({ text, urlSafe: true });
    if (bytes === undefined) return undefined;

    return decodeUtf8(bytes);
}
