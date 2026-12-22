import { toBytes } from "../utils/encoding.util.js";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/**
 * Encodes text or bytes as Base32, the form of authenticator app secrets.
 *
 * Text is encoded as UTF-8 first; bytes are written as they are. The result
 * follows RFC 4648: uppercase letters and `2` to `7`, with `=` padding to a
 * multiple of 8 characters. Nothing throws and no input is mutated.
 *
 * @example
 * encodeBase32("hi") // "NBUQ===="
 * encodeBase32(new Uint8Array([255, 0])) // "74AA===="
 * encodeBase32("") // ""
 * @see {@link decodeBase32ToBytes} Reads Base32 back.
 * @see {@link encodeBase64} Encodes as Base64.
 */
export function encodeBase32(value: string | Uint8Array): string {
    let encoded = "";
    let buffer = 0;
    let bits = 0;
    for (const byte of toBytes(value)) {
        buffer = (buffer << 8) | byte;
        bits += 8;
        while (bits >= 5) {
            bits -= 5;
            encoded += alphabet[(buffer >> bits) & 31];
        }
    }

    if (bits > 0) {
        encoded += alphabet[(buffer << (5 - bits)) & 31];
    }

    return encoded.padEnd(Math.ceil(encoded.length / 8) * 8, "=");
}
