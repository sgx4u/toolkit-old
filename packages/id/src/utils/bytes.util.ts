import { encodeHex } from "@sgx4u/encoding-toolkit";

/**
 * Reads bytes as one unsigned big-endian number.
 *
 * @example
 * bytesToBigInt(new Uint8Array([1, 0])) // 256n
 */
export function bytesToBigInt(bytes: Uint8Array): bigint {
    // `BigInt` reads hex text in linear time, unlike adding byte by byte.
    return bytes.length === 0 ? 0n : BigInt(`0x${encodeHex(bytes)}`);
}
