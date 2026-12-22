import { toBytes } from "../utils/encoding.util.js";

/**
 * Encodes text or bytes as lowercase hexadecimal.
 *
 * Text is encoded as UTF-8 first; bytes, in a `Uint8Array` or an
 * `ArrayBuffer`, are written as they are. Each byte becomes two digits.
 * Nothing throws and no input is mutated.
 *
 * @example
 * encodeHex("hi") // "6869"
 * encodeHex(new Uint8Array([0, 255])) // "00ff"
 * encodeHex("") // ""
 * @see {@link decodeHex} Reads hexadecimal as text.
 * @see {@link decodeHexToBytes} Reads hexadecimal as bytes.
 * @see {@link encodeBase64} Encodes as Base64.
 */
export function encodeHex(value: string | Uint8Array | ArrayBuffer): string {
    let encoded = "";
    for (const byte of toBytes(value)) {
        encoded += byte.toString(16).padStart(2, "0");
    }

    return encoded;
}
