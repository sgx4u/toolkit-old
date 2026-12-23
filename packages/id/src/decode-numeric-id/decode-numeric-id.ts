import {
    countDigits,
    maximumNumericId,
    readNumericId,
    readNumericIdSettings,
} from "../utils/numeric-id.util.js";
import type { DecodeNumericIdArgumentsType } from "./decode-numeric-id.type.js";

/**
 * Reads the number back from a text of `encodeNumericId`.
 *
 * The result is a `number` when it is in the safe range and a `bigint` past
 * it. Only the exact text the encoder writes is read: other characters, a
 * text of a length the number is not written with, and a number past 64 bits
 * give `undefined`. A made-up text of the right length can still read as some
 * number, so treat a row that is not found as usual.
 *
 * @throws {RangeError} When an option is out of range.
 * @example
 * decodeNumericId({ text: "fcNKNl" }) // 1234
 * decodeNumericId({ text: "abc" }) // undefined
 * @see {@link encodeNumericId} Writes the text.
 */
export function decodeNumericId({
    alphabet,
    minimumLength,
    text,
}: DecodeNumericIdArgumentsType): number | bigint | undefined {
    const settings = readNumericIdSettings({
        alphabet,
        functionName: "decodeNumericId",
        minimumLength,
    });
    const base = BigInt(settings.characters.length);
    const longest = Math.max(
        settings.minimumLength,
        countDigits({ value: maximumNumericId, base }),
    );
    // A character is at most two code units, so longer text is never read.
    if (text.length > longest * 2) return undefined;

    const length = [...text].length;
    if (length < settings.minimumLength || length > longest) return undefined;

    const value = readNumericId({ characters: settings.characters, text });
    if (value === undefined || value > maximumNumericId) return undefined;

    // A number that needs fewer characters is never written this long.
    if (
        length > settings.minimumLength &&
        countDigits({ value, base }) !== length
    ) {
        return undefined;
    }

    return value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : value;
}
