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
 * identified by its own shape or its place is replaced: a known prefix, a
 * fixed length, a PEM private-key block, the password of
 * `scheme://user:password@host`, and the value after `Bearer` or `Basic`,
 * or after `Token` or `ApiKey` in an `Authorization` header. Only that
 * password or value is replaced, not the text around it. Without
 * an `Authorization` name before it, a `Bearer` value is replaced when it
 * looks like a token and a `Basic` value when it decodes to
 * `user:password`. A secret right after an escape of escaped or encoded text,
 * such as `\n` or `%3D`, is found. A JSON Web Token with a header over 4,096
 * characters is not. A URL password that holds `/`, `?` or `#` without
 * percent-encoding is found only with at most 256 characters before the first
 * such mark and 256 after it. One that starts with digits and then one of the
 * three reads as a port and is not found. So does one that starts with digits,
 * then `,` or `;` and a `name=`. Other text is left unchanged. Of matches that
 * overlap, the earliest, then the longest, is replaced, and one that runs
 * past it is replaced from where it ends. The default replacement is `[REDACTED]`.
 * No input is mutated. An error thrown by your own `replacement` is not caught.
 *
 * @example
 * redactSecrets("token ghp_abcdefghijklmnopqrstuvwxyz1234567890")
 * // "token [REDACTED]"
 * redactSecrets({ text: "no secret here" }) // "no secret here"
 * redactSecrets("Authorization: Bearer abc123") // "Authorization: Bearer [REDACTED]"
 * redactSecrets("postgres://admin:hunter2@db/app") // "postgres://admin:[REDACTED]@db/app"
 * @see {@link maskString} Masks the middle of text.
 * @see {@link maskEmail} Masks the local part of an email address.
 * @see {@link redactText} Also finds personal data, with reversible
 * placeholders.
 * @see {@link redactUrl} Also hides secret query parameters of a URL.
 * @see {@link redactObject} Redacts every string of an object.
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
