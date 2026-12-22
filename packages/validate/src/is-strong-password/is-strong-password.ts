import { readTextArguments } from "../utils/arguments.util.js";
import { listFailedPasswordRules } from "../utils/password-policy.util.js";
import type { IsStrongPasswordArgumentsType } from "./is-strong-password.type.js";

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
 * @see {@link listPasswordIssues} Lists the rules this check finds missing.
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

    return (
        listFailedPasswordRules({
            text,
            minimumLength,
            requireLowercase,
            requireUppercase,
            requireNumber,
            requireSymbol,
        }).length === 0
    );
}
