import { decodeHexToBytes } from "@sgx4u/encoding-toolkit";
import type { DecodeBase62ArgumentsType } from "./decode-base62.type.js";

const base62Pattern = /^[0-9A-Za-z]+$/;
/** Digits in one piece; 62 to this power still fits 60 bits. */
const pieceWidth = 10;

/**
 * Decodes Base62 text to a number, or to bytes of a given length.
 *
 * Text alone gives a `bigint`, leading zeros allowed. With `byteLength` it
 * gives that many big-endian bytes, and the text must have the width
 * `encodeBase62` writes for that length. Empty text, any other character, a
 * wrong width and a value too large for the bytes give `undefined`; empty
 * text with a `byteLength` of 0 gives no bytes. The time grows faster than
 * the length, so limit the length of text from outside.
 *
 * @throws {RangeError} When `byteLength` is not a whole number of 0 or more.
 * @example
 * decodeBase62("4C92") // 1000000n
 * decodeBase62({ text: "001", byteLength: 2 }) // Uint8Array [0, 1]
 * decodeBase62("a-b") // undefined
 * @see {@link encodeBase62} Writes Base62.
 */
export function decodeBase62(text: string): bigint | undefined;
export function decodeBase62(
    input: DecodeBase62ArgumentsType,
): Uint8Array<ArrayBuffer> | undefined;
export function decodeBase62(
    input: string | DecodeBase62ArgumentsType,
): bigint | Uint8Array<ArrayBuffer> | undefined {
    if (typeof input === "string") return readNumber(input);

    const { byteLength, text } = input;
    if (!Number.isInteger(byteLength) || byteLength < 0) {
        throw new RangeError(
            `decodeBase62: byteLength must be a whole number of 0 or more, received ${byteLength}`,
        );
    }
    // Checked before reading, so long text for few bytes costs nothing.
    if (text.length !== Math.ceil((byteLength * 8) / Math.log2(62))) {
        return undefined;
    }
    if (byteLength === 0) return new Uint8Array(0);

    const value = readNumber(text);
    if (value === undefined) return undefined;

    const hex = value.toString(16);
    if (hex.length > byteLength * 2) return undefined;

    return decodeHexToBytes(hex.padStart(byteLength * 2, "0"));
}

/** Reads Base62 text as a number, or `undefined` when it is not Base62. */
function readNumber(text: string): bigint | undefined {
    if (!base62Pattern.test(text)) return undefined;

    let pieces: bigint[] = [];
    // The first piece is the short one, so that all the others are full.
    let end = text.length % pieceWidth || pieceWidth;
    for (let start = 0; start < text.length; start = end, end += pieceWidth) {
        pieces.push(readPiece(text.slice(start, end)));
    }

    // Neighbours are joined in pairs: multiplying numbers of equal size is
    // far faster than adding one short piece at a time to a long number.
    let power = 62n ** 10n;
    while (pieces.length > 1) {
        const joined: bigint[] = [];
        const odd = pieces.length % 2;
        if (odd === 1) joined.push(pieces[0] as bigint);
        for (let index = odd; index < pieces.length; index += 2) {
            joined.push(
                (pieces[index] as bigint) * power +
                    (pieces[index + 1] as bigint),
            );
        }
        pieces = joined;
        power *= power;
    }

    return pieces[0];
}

/** Reads at most 10 Base62 characters. */
function readPiece(piece: string): bigint {
    let value = 0n;
    for (let index = 0; index < piece.length; index += 1) {
        const code = piece.charCodeAt(index);
        // `0`-`9` are 0 to 9, `A`-`Z` 10 to 35 and `a`-`z` 36 to 61.
        const digit =
            code <= 57 ? code - 48 : code <= 90 ? code - 55 : code - 61;
        value = value * 62n + BigInt(digit);
    }

    return value;
}
