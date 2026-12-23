import { ID_ALPHABETS } from "../constants/id-alphabets.constant.js";
import { bytesToBigInt } from "../utils/bytes.util.js";

/** Digits in one piece; 62 to this power still fits 60 bits. */
const pieceWidth = 10;
const pieceBase = 62n ** 10n;

/**
 * Encodes a number or bytes in Base62: digits, then uppercase, then lowercase
 * letters.
 *
 * A `bigint` is written without leading zeros. Bytes are read as one big-endian
 * number and padded with `0` to the width their length needs (16 bytes give 22
 * characters), so values of one length keep their order as text and can be read
 * back to the same bytes. No bytes give empty text. Other libraries may put
 * lowercase before uppercase, and then their text reads differently.
 *
 * @throws {RangeError} When a `bigint` is negative.
 * @example
 * encodeBase62(61n) // "z"
 * encodeBase62(1000000n) // "4C92"
 * encodeBase62(new Uint8Array([0, 1])) // "001"
 * @see {@link decodeBase62} Reads it back.
 * @see {@link encodeNumericId} Writes a number so that neighbours look unrelated.
 * @see {@link shortenUuid} Writes a UUID in Base62.
 */
export function encodeBase62(value: bigint | Uint8Array): string {
    if (typeof value === "bigint") {
        if (value < 0n) {
            throw new RangeError(
                `encodeBase62: value must be 0 or more, received ${value}`,
            );
        }

        return writeNumber(value);
    }
    if (value.length === 0) return "";

    const width = Math.ceil((value.length * 8) / Math.log2(62));

    return writeNumber(bytesToBigInt(value)).padStart(width, "0");
}

/** Writes a number that is 0 or more in Base62. */
function writeNumber(value: bigint): string {
    // Each power is the square of the last, to split the number in halves.
    const powers = [pieceBase];
    while ((powers[powers.length - 1] as bigint) <= value) {
        powers.push((powers[powers.length - 1] as bigint) ** 2n);
    }

    return writeHalves({ value, powers, level: powers.length - 1 }).replace(
        /^0+(?=.)/,
        "",
    );
}

/** Writes a number below `powers[level]` at its full width. */
function writeHalves({
    level,
    powers,
    value,
}: {
    level: number;
    powers: bigint[];
    value: bigint;
}): string {
    if (level === 0) return writePiece(value);

    const half = powers[level - 1] as bigint;

    return (
        writeHalves({ value: value / half, powers, level: level - 1 }) +
        writeHalves({ value: value % half, powers, level: level - 1 })
    );
}

/** Writes a number below 62 to the power of 10 as 10 characters. */
function writePiece(value: bigint): string {
    let rest = value;
    let text = "";
    for (let index = 0; index < pieceWidth; index += 1) {
        text = ID_ALPHABETS.base62.charAt(Number(rest % 62n)) + text;
        rest /= 62n;
    }

    return text;
}
