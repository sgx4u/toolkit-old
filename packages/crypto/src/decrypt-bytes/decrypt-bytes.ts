import { toBytes } from "../utils/bytes.util.js";
import { decryptWithKeys } from "../utils/encryption.util.js";
import type { DecryptBytesArgumentsType } from "./decrypt-bytes.type.js";

/**
 * Gives back the bytes `encryptBytes` encrypted.
 *
 * It gives `undefined` for a wrong key, another `context`, changed or cut
 * bytes and other data, and never part of the bytes.
 *
 * @throws {RangeError} When a key is not 32 bytes of Base64.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * await decryptBytes({ encrypted: new Uint8Array(40), key: generateEncryptionKey() }) // undefined
 * @see {@link encryptBytes} Encrypts bytes.
 */
export async function decryptBytes({
    encrypted,
    key,
    oldKeys = [],
    context = "",
}: DecryptBytesArgumentsType): Promise<Uint8Array<ArrayBuffer> | undefined> {
    return decryptWithKeys({
        functionName: "decryptBytes",
        encrypted: toBytes(encrypted),
        key,
        oldKeys,
        context,
    });
}
