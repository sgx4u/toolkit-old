import {
    countDigits,
    maximumNumericId,
    readNumericIdSettings,
    writeNumericId,
} from "../utils/numeric-id.util.js";
import type { EncodeNumericIdArgumentsType } from "./encode-numeric-id.type.js";

/**
 * Writes a database number as a short text whose neighbours look unrelated.
 *
 * It suits a public address over an auto-increment key: the text does not show
 * how many rows there are, and no second column is needed. The same number,
 * alphabet and minimum length always give the same text, and different numbers
 * never share one. It hides, it does not protect: anyone who knows the
 * alphabet can read the number, so still check who may see the row. A stored
 * or shared text reads only with the same `alphabet` and `minimumLength`.
 *
 * @throws {RangeError} When `id` is not a whole number from 0, is past the
 * safe range of `number` or past 64 bits, or an option is out of range.
 * @example
 * encodeNumericId({ id: 1234 }) // "fcNKNl"
 * encodeNumericId({ id: 1235 }) // "4Uxmki"
 * @see {@link decodeNumericId} Reads the number back.
 */
export function encodeNumericId({
    alphabet,
    id,
    minimumLength,
}: EncodeNumericIdArgumentsType): string {
    const functionName = "encodeNumericId";
    const settings = readNumericIdSettings({
        alphabet,
        functionName,
        minimumLength,
    });
    const isValid =
        typeof id === "bigint"
            ? id >= 0n && id <= maximumNumericId
            : Number.isSafeInteger(id) && id >= 0;
    if (!isValid) {
        throw new RangeError(
            `${functionName}: id must be a whole number from 0, at most Number.MAX_SAFE_INTEGER or a bigint of 64 bits, received ${id}`,
        );
    }

    const value = BigInt(id);
    const length = Math.max(
        settings.minimumLength,
        countDigits({ value, base: BigInt(settings.characters.length) }),
    );

    return writeNumericId({ characters: settings.characters, length, value });
}
