import type { CryptoDataType } from "../types/crypto.type.js";

/**
 * Gives the bytes of text, as UTF-8, or a copy of the bytes, so that Web Crypto
 * gets an `ArrayBuffer` of exactly this data.
 */
export function toBytes(data: CryptoDataType): Uint8Array<ArrayBuffer> {
    if (typeof data === "string") return new TextEncoder().encode(data);
    if (data instanceof ArrayBuffer) return new Uint8Array(data.slice(0));

    return new Uint8Array(data);
}
