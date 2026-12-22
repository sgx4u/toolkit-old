import type { PasswordIssueType } from "../list-password-issues/list-password-issues.type.js";

const lowercasePattern = /\p{Ll}/u;
const uppercasePattern = /\p{Lu}/u;
const numberPattern = /\p{Nd}/u;
const symbolPattern = /[^\p{L}\p{M}\p{N}\p{Z}\p{C}]/u;

/** The password policy after defaults and length clamping. */
export type PasswordPolicyType = {
    text: string;
    minimumLength: number;
    requireLowercase: boolean;
    requireUppercase: boolean;
    requireNumber: boolean;
    requireSymbol: boolean;
};

/**
 * Lists the password-policy rules `text` fails, in a fixed order.
 *
 * `NaN` and a negative minimum become `0`, and a fraction is cut to a
 * whole number.
 */
export function listFailedPasswordRules(
    policy: PasswordPolicyType,
): PasswordIssueType[] {
    const issues: PasswordIssueType[] = [];
    if (countCodePoints(policy.text) < Math.trunc(policy.minimumLength)) {
        issues.push("minimum-length");
    }
    if (policy.requireLowercase && !lowercasePattern.test(policy.text)) {
        issues.push("lowercase");
    }
    if (policy.requireUppercase && !uppercasePattern.test(policy.text)) {
        issues.push("uppercase");
    }
    if (policy.requireNumber && !numberPattern.test(policy.text)) {
        issues.push("number");
    }
    if (policy.requireSymbol && !symbolPattern.test(policy.text)) {
        issues.push("symbol");
    }

    return issues;
}

/** Counts Unicode code points in `text`. */
function countCodePoints(text: string): number {
    return Array.from(text).length;
}
