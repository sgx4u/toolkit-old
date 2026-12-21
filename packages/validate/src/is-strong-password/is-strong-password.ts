import { readTextArguments } from "../utils/arguments.util.js";
import type { IsStrongPasswordArgumentsType } from "./is-strong-password.type.js";

const lowercasePattern = /\p{Ll}/u;
const uppercasePattern = /\p{Lu}/u;
const numberPattern = /\p{Nd}/u;
const symbolPattern = /[^\p{L}\p{M}\p{N}\p{Z}\p{C}]/u;

/**
 * Reports whether the text meets a password policy.
 *
 * The call takes the text itself or one arguments object. The default
 * policy is at least 8 code points, with one lowercase letter, one
 * uppercase letter, one number and one symbol. A symbol is a visible
 * character that is not a letter, a number or a combining mark. Every
 * requirement can be turned off, and the minimum length can be changed.
 * `NaN` and a negative minimum become `0`, and a fraction is cut to a
 * whole number. Passing this check is not a promise that the password is
 * hard to guess. Nothing throws and no input is mutated.
 *
 * @example
 * isStrongPassword("Abcdef1!") // true
 * isStrongPassword("abcdef") // false
 * isStrongPassword({
 *     text: "abcdefgh",
 *     requireUppercase: false,
 *     requireNumber: false,
 *     requireSymbol: false,
 * }) // true
 * @see {@link isAlphanumeric} Checks that every grapheme is a letter or digit.
 * @see {@link getPasswordStrength} Estimates how guessable a password is.
 * @see {@link isCommonPassword} Checks the common-password list.
 */
export function isStrongPassword(
    input: string | IsStrongPasswordArgumentsType,
): boolean {
    const {
        text,
        minimumLength = 8,
        requireLowercase = true,
        requireUppercase = true,
        requireNumber = true,
        requireSymbol = true,
    } = readTextArguments<IsStrongPasswordArgumentsType>(input);

    if (countCodePoints(text) < Math.trunc(minimumLength)) return false;
    if (requireLowercase && !lowercasePattern.test(text)) return false;
    if (requireUppercase && !uppercasePattern.test(text)) return false;
    if (requireNumber && !numberPattern.test(text)) return false;
    if (requireSymbol && !symbolPattern.test(text)) return false;

    return true;
}

/** Counts Unicode code points in `text`. */
function countCodePoints(text: string): number {
    return Array.from(text).length;
}
