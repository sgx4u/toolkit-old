import { toBytes } from "../utils/bytes.util.js";
import { encryptWithKey } from "../utils/encryption.util.js";
import type { EncryptBytesArgumentsType } from "./encrypt-bytes.type.js";

/**
 * Encrypts bytes with AES-256-GCM, such as a file before it is stored.
 *
 * The result is one version byte, a random 96-bit nonce and the ciphertext
 * with its tag, 29 bytes more than the input. All of it is held in memory.
 *
 * @throws {RangeError} When the key is not 32 bytes of Base64.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * (await encryptBytes({ bytes: new Uint8Array(3), key: generateEncryptionKey() })).length // 32
 * @see {@link decryptBytes} Reads the bytes back.
 * @see {@link encryptText} Encrypts text.
 */
export async function encryptBytes({
    bytes,
    key,
    context = "",
}: EncryptBytesArgumentsType): Promise<Uint8Array<ArrayBuffer>> {
    return encryptWithKey({
        functionName: "encryptBytes",
        bytes: toBytes(bytes),
        key,
        context,
    });
}
