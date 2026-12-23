import {
    decodeBase64ToBytes,
    decodeBase64UrlToBytes,
} from "@sgx4u/encoding-toolkit";
import { toBytes } from "./bytes.util.js";
import { getSubtleCrypto } from "./subtle.util.js";

/** The first byte of an encrypted result, the version of its layout. */
const formatVersion = 1;
const nonceLength = 12;
const tagLength = 16;

/** The arguments of `encryptWithKey`. */
type EncryptWithKeyArgumentsType = {
    functionName: string;
    bytes: Uint8Array<ArrayBuffer>;
    key: string;
    context: string;
};

/**
 * Encrypts bytes with AES-256-GCM into the version byte, a random nonce and
 * the ciphertext with its tag.
 *
 * @throws {RangeError} When the key is not 32 bytes.
 * @throws {Error} When `crypto.subtle` is missing.
 */
export async function encryptWithKey({
    functionName,
    bytes,
    key,
    context,
}: EncryptWithKeyArgumentsType): Promise<Uint8Array<ArrayBuffer>> {
    const subtle = getSubtleCrypto(functionName);
    const nonce = crypto.getRandomValues(new Uint8Array(nonceLength));
    const ciphertext = await subtle.encrypt(
        { name: "AES-GCM", iv: nonce, additionalData: toBytes(context) },
        await importKey(functionName, "key", key),
        bytes,
    );
    const result = new Uint8Array(1 + nonceLength + ciphertext.byteLength);
    result[0] = formatVersion;
    result.set(nonce, 1);
    result.set(new Uint8Array(ciphertext), 1 + nonceLength);

    return result;
}

/** The arguments of `decryptWithKeys`. */
type DecryptWithKeysArgumentsType = {
    functionName: string;
    encrypted: Uint8Array<ArrayBuffer>;
    key: string;
    oldKeys: readonly string[];
    context: string;
};

/**
 * Decrypts what `encryptWithKey` wrote, trying the key and then the old keys.
 *
 * Gives `undefined` for another layout, a wrong key, another context or a
 * changed byte.
 *
 * @throws {RangeError} When a key is not 32 bytes.
 * @throws {Error} When `crypto.subtle` is missing.
 */
export async function decryptWithKeys({
    functionName,
    encrypted,
    key,
    oldKeys,
    context,
}: DecryptWithKeysArgumentsType): Promise<Uint8Array<ArrayBuffer> | undefined> {
    const subtle = getSubtleCrypto(functionName);
    const keys = [await importKey(functionName, "key", key)];
    for (const oldKey of oldKeys) {
        keys.push(await importKey(functionName, "oldKeys", oldKey));
    }

    if (
        encrypted[0] !== formatVersion ||
        encrypted.length < 1 + nonceLength + tagLength
    ) {
        return undefined;
    }

    const algorithm = {
        name: "AES-GCM",
        iv: encrypted.subarray(1, 1 + nonceLength),
        additionalData: toBytes(context),
    };
    for (const candidate of keys) {
        try {
            const bytes = await subtle.decrypt(
                algorithm,
                candidate,
                encrypted.subarray(1 + nonceLength),
            );
            return new Uint8Array(bytes);
        } catch {
            // The tag did not match: try the next key.
        }
    }

    return undefined;
}

/**
 * Reads a key from URL-safe or standard Base64.
 *
 * @throws {RangeError} When the text is not 32 bytes of Base64.
 */
async function importKey(
    functionName: string,
    name: string,
    key: string,
): ReturnType<typeof globalThis.crypto.subtle.importKey> {
    const bytes = decodeBase64UrlToBytes(key) ?? decodeBase64ToBytes(key);
    if (bytes?.length !== 32) {
        throw new RangeError(
            `${functionName}: ${name} must be 32 bytes as Base64 text, such as generateEncryptionKey returns`,
        );
    }

    return getSubtleCrypto(functionName).importKey(
        "raw",
        bytes,
        "AES-GCM",
        false,
        ["encrypt", "decrypt"],
    );
}
