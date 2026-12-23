import { encodeBase64Url } from "@sgx4u/encoding-toolkit";
import { toBytes } from "../utils/bytes.util.js";
import { encryptWithKey } from "../utils/encryption.util.js";
import type { EncryptTextArgumentsType } from "./encrypt-text.type.js";

/**
 * Encrypts a text with AES-256-GCM into one string, such as for a database
 * column.
 *
 * The result is `v1.` and URL-safe Base64 of a random 96-bit nonce and the
 * ciphertext with its tag, so encrypting the same text twice gives two
 * results. The length of the text shows. With random nonces, change the key
 * before 4 billion encryptions.
 *
 * @throws {RangeError} When the key is not 32 bytes of Base64.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * (await encryptText({ text: "secret", key: generateEncryptionKey() })).startsWith("v1.") // true
 * @see {@link decryptText} Reads the text back.
 * @see {@link encryptBytes} Encrypts bytes.
 * @see {@link generateEncryptionKey} Creates a key.
 */
export async function encryptText({
    text,
    key,
    context = "",
}: EncryptTextArgumentsType): Promise<string> {
    const encrypted = await encryptWithKey({
        functionName: "encryptText",
        bytes: toBytes(text),
        key,
        context,
    });

    return `v1.${encodeBase64Url(encrypted.subarray(1))}`;
}
