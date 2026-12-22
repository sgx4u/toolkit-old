import { commonPasswords } from "../data/common-passwords.data.js";
import { toAsciiLowerCase } from "../utils/ascii-case.util.js";

let passwords: Set<string> | undefined;

/**
 * Reports whether text is one of the most common passwords.
 *
 * The table is the SecLists `10k-most-common` list. Matching ignores
 * ASCII case, so `Password` and `PASSWORD` match `password`. A password
 * that is not on the list and empty text give `false`. Passing
 * `isStrongPassword` does not mean the text is absent from this list.
 * Nothing throws and no input is mutated.
 *
 * @example
 * isCommonPassword("password") // true
 * isCommonPassword("123456") // true
 * isCommonPassword("PASSWORD") // true
 * isCommonPassword("correct horse battery staple") // false
 * @see {@link isStrongPassword} Checks a password policy.
 * @see {@link getPasswordStrength} Estimates how guessable a password is.
 */
export function isCommonPassword(text: string): boolean {
    return readPasswords().has(toAsciiLowerCase(text));
}

/** The password set, built on the first call. */
function readPasswords(): Set<string> {
    passwords ??= new Set(commonPasswords.split("\n"));

    return passwords;
}
