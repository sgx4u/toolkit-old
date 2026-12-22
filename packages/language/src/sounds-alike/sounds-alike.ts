import { getDoubleMetaphone } from "../get-double-metaphone/get-double-metaphone.js";
import { getMetaphone } from "../get-metaphone/get-metaphone.js";
import { getSoundex } from "../get-soundex/get-soundex.js";
import type {
    SoundsAlikeAlgorithmType,
    SoundsAlikeArgumentsType,
} from "./sounds-alike.type.js";

/**
 * Reports whether two words share a phonetic code.
 *
 * `"soundex"` and `"metaphone"` match when the codes are equal.
 * `"double-metaphone"`, the default, matches when any primary or secondary
 * code of one word equals any code of the other, so `Smith` and `Schmidt`
 * match. Text that cannot be encoded does not match. Nothing throws and
 * the inputs are not mutated.
 *
 * @example
 * soundsAlike({ first: "Smith", second: "Schmidt" }) // true
 * soundsAlike({ first: "Robert", second: "Rupert", algorithm: "soundex" }) // true
 * soundsAlike({ first: "Smith", second: "Jones" }) // false
 * @see {@link getSoundex} Encodes an English name as a four-character code.
 * @see {@link getMetaphone} Encodes an English word by its consonant sounds.
 * @see {@link getDoubleMetaphone} Returns two codes, for a second pronunciation.
 */
export function soundsAlike({
    first,
    second,
    algorithm = "double-metaphone",
}: SoundsAlikeArgumentsType): boolean {
    return codesMatch({ first, second, algorithm });
}

/** Whether the chosen codes of `first` and `second` match. */
function codesMatch({
    first,
    second,
    algorithm,
}: {
    first: string;
    second: string;
    algorithm: SoundsAlikeAlgorithmType;
}): boolean {
    if (algorithm === "soundex") {
        const left = getSoundex(first);
        const right = getSoundex(second);
        return left !== undefined && left === right;
    }

    if (algorithm === "metaphone") {
        const left = getMetaphone(first);
        const right = getMetaphone(second);
        return left !== undefined && left === right;
    }

    const left = getDoubleMetaphone(first);
    const right = getDoubleMetaphone(second);
    if (left === undefined || right === undefined) return false;

    const leftCodes = [left.primary, left.secondary];
    const rightCodes = [right.primary, right.secondary];
    return leftCodes.some(
        (leftCode) => leftCode.length > 0 && rightCodes.includes(leftCode),
    );
}
