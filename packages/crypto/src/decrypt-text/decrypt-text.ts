import { decodeBase64UrlToBytes } from "@sgx4u/encoding-toolkit";
import { decryptWithKeys } from "../utils/encryption.util.js";
import type { DecryptTextArgumentsType } from "./decrypt-text.type.js";

/**
 * Gives back the text `encryptText` encrypted.
 *
 * It gives `undefined` for a wrong key, another `context`, a changed or cut
 * result and other text, without saying which, and never part of the text. An
 * empty text gives `""`, so test the result against `undefined`.
 *
 * @throws {RangeError} When a key is not 32 bytes of Base64.
 * @throws {Error} When `crypto.subtle` is missing.
 *
 * @example
 * await decryptText({ encrypted: "v1.uCHZcqp34Hm9528-eIr-ucG1q07SK96s842gVOEKTkgsQA", key: "A".repeat(43) }) // "secret"
 * await decryptText({ encrypted: "v1.AAAA", key: "A".repeat(43) }) // undefined
 * @see {@link encryptText} Encrypts a text.
 */
export async function decryptText({
    encrypted,
    key,
    oldKeys = [],
    context = "",
}: DecryptTextArgumentsType): Promise<string | undefined> {
    const body = encrypted.startsWith("v1.")
        ? decodeBase64UrlToBytes(encrypted.slice(3))
        : undefined;
    const layout = new Uint8Array(1 + (body?.length ?? 0));
    if (body !== undefined) {
        layout[0] = 1;
        layout.set(body, 1);
    }

    const bytes = await decryptWithKeys({
        functionName: "decryptText",
        encrypted: layout,
        key,
        oldKeys,
        context,
    });
    if (bytes === undefined) return undefined;

    try {
        // Bytes that are not text, and a leading U+FEFF, stay what they are.
        return new TextDecoder("utf-8", {
            fatal: true,
            ignoreBOM: true,
        }).decode(bytes);
    } catch {
        return undefined;
    }
}
