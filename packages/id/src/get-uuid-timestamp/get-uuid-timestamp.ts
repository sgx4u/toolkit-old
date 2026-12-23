import { bytesToBigInt } from "../utils/bytes.util.js";
import { readUuidBytes } from "../utils/uuid.util.js";

/** 100-nanosecond steps from 15 October 1582 to 1 January 1970. */
const gregorianOffset = 0x01b21dd213814000n;

/**
 * Reads the creation time of a version 1, 6 or 7 UUID.
 *
 * The result is a `Date`, cut to whole milliseconds. Every other version has
 * no time and gives `undefined`, as does text that is not an RFC 9562 UUID in
 * the 8-4-4-4-12 form. Either letter case is read.
 *
 * @example
 * getUuidTimestamp("017f22e2-79b0-7cc3-98c4-dc0c0c07398f")?.toISOString() // "2022-02-22T19:22:22.000Z"
 * getUuidTimestamp("2ed6657d-e927-568b-95e1-2665a8aea6a2") // undefined
 * @see {@link createUuidV7} Creates a UUID with a time.
 * @see {@link getUlidTimestamp} The same for a ULID.
 */
export function getUuidTimestamp(text: string): Date | undefined {
    const bytes = readUuidBytes(text);
    if (bytes === undefined || ((bytes[8] as number) & 0xc0) !== 0x80) {
        return undefined;
    }

    const version = (bytes[6] as number) >> 4;
    if (version === 7) {
        return new Date(Number(bytesToBigInt(bytes.subarray(0, 6))));
    }
    if (version !== 1 && version !== 6) return undefined;

    const high = bytesToBigInt(bytes.subarray(0, 8));
    // Version 6 is in time order; version 1 stores the low part first.
    const steps =
        version === 6
            ? ((high >> 16n) << 12n) | (high & 0xfffn)
            : ((high & 0xfffn) << 48n) |
              (((high >> 16n) & 0xffffn) << 32n) |
              (high >> 32n);
    const sinceEpoch = steps - gregorianOffset;
    // Down, not toward zero, for a time before 1970.
    const milliseconds =
        sinceEpoch / 10_000n - (sinceEpoch % 10_000n < 0n ? 1n : 0n);

    return new Date(Number(milliseconds));
}
