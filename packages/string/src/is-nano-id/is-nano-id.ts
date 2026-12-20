import { readTextArguments } from "../utils/arguments.util.js";
import { toCount } from "../utils/count.util.js";
import type { IsNanoIdArgumentsType } from "./is-nano-id.type.js";

const defaultAlphabet =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

/**
 * Reports whether the text is a NanoID.
 *
 * The call takes the text itself or one arguments object. The default
 * alphabet is `A-Za-z0-9_-` and the default length is 21. Length is
 * counted in Unicode code points. `NaN` and a negative length become `0`,
 * and a fraction is cut to a whole number. An empty alphabet matches only
 * empty text of length `0`. Nothing throws and no input is mutated.
 *
 * @example
 * isNanoId("V1StGXR8_Z5jdHi6B-myT") // true
 * isNanoId("A".repeat(21)) // true
 * isNanoId("short") // false
 * isNanoId({ text: "abab", length: 4, alphabet: "ab" }) // true
 * @see {@link isUuid} Checks a UUID.
 * @see {@link isUlid} Checks a ULID.
 * @see {@link isCuid} Checks a CUID.
 * @see {@link isCuid2} Checks a CUID2.
 */
export function isNanoId(input: string | IsNanoIdArgumentsType): boolean {
    const {
        text,
        length = 21,
        alphabet = defaultAlphabet,
    } = readTextArguments<IsNanoIdArgumentsType>(input);

    const expected = toCount(length);
    const characters = Array.from(text);
    if (characters.length !== expected) return false;

    const allowed = new Set(Array.from(alphabet));
    return characters.every((character) => allowed.has(character));
}
