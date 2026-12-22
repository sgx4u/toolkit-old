import { readTextArguments } from "../utils/arguments.util.js";
import { findSecrets } from "../utils/secret.util.js";
import type {
    RedactSecretsArgumentsType,
    SecretKindType,
    SecretReplacementType,
} from "./redact-secrets.type.js";

/**
 * Replaces API keys, tokens and private keys in text before it is logged
 * or sent to a model.
 *
 * The call takes the bare text or one arguments object. Only a secret
 * identified by its own shape is replaced: a known prefix, a fixed length
 * or a PEM private-key block. Ordinary text is left unchanged. Matches
 * that overlap keep the earliest, then the longest. The default
 * replacement is `[REDACTED]`. Nothing throws and no input is mutated.
 *
 * @example
 * redactSecrets("token ghp_abcdefghijklmnopqrstuvwxyz1234567890")
 * // "token [REDACTED]"
 * redactSecrets({ text: "no secret here" }) // "no secret here"
 * @see {@link maskString} Masks the middle of text.
 * @see {@link maskEmail} Masks the local part of an email address.
 * @see {@link redactText} Also finds personal data, with reversible
 * placeholders.
 */
export function redactSecrets(
    input: string | RedactSecretsArgumentsType,
): string {
    const { text, replacement = "[REDACTED]" } =
        readTextArguments<RedactSecretsArgumentsType>(input);
    const matches = findSecrets(text);
    if (matches.length === 0) return text;

    let result = "";
    let cursor = 0;
    for (const match of matches) {
        result += text.slice(cursor, match.start);
        result += writeReplacement(replacement, match.kind, match.matched);
        cursor = match.end;
    }

    return result + text.slice(cursor);
}

/** The replacement text for one match. */
function writeReplacement(
    replacement: string | SecretReplacementType,
    kind: SecretKindType,
    matched: string,
): string {
    return typeof replacement === "function"
        ? replacement(kind, matched)
        : replacement;
}
