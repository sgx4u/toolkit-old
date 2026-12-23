import { normalizeName } from "../utils/sensitive-name.util.js";
import { findUrlSecretRanges } from "../utils/url.util.js";
import type { RedactUrlArgumentsType } from "./redact-url.type.js";

/**
 * Hides the password and the secret parameters of a URL before it is logged
 * or reported.
 *
 * The call takes the URL itself or one arguments object. Replaced are the
 * password of `//user:password@host`, the values of secret parameters in the
 * query and the fragment, and every secret `redactSecrets` finds. Everything
 * else stays character for character, and a URL without secrets comes back
 * unchanged. A parameter is secret when its name is `code`, `key`, `sig`,
 * `sid`, `passcode`, `password2`, `password_confirmation`,
 * `password_hash`, `db_pass`, `confirm_pass`, `pin`, `cvv`, `cvc`, `otp`,
 * `otp_code`, `auth`, `jwt`, `session`, `session_id` or an access key id or
 * signed-URL credential, or ends in `token`, `secret`, `password`, `passwd`,
 * `passphrase`, `api_key`, `signature`, `secret_key`, `secret_key_base`,
 * `access_key`, `private_key`, `encryption_key`, `signing_key`,
 * `subscription_key`, `auth_key`, `account_key`, `password_confirm`,
 * `credential`, `cookie` or `authorization`, or when its last word is `pass`
 * or `pwd`. Case, `-`, `_` and `.` do not count. An encoded value that
 * holds such a parameter or a known secret, such as a return address, is
 * replaced whole. A user name without a password stays unless it is a known
 * secret. A secret in the path without a known shape stays. A password that
 * holds `/`, `?` or `#` should be percent-encoded; one that is not is still
 * hidden, unless it starts with digits and then one of the three, which
 * reads as a port, as do digits followed by `,` or `;` and a `name=`. Nothing
 * throws and no input is mutated.
 *
 * @example
 * redactUrl("postgres://admin:hunter2@db.example.com/app")
 * // "postgres://admin:[REDACTED]@db.example.com/app"
 * redactUrl("/callback?code=abc123&page=2") // "/callback?code=[REDACTED]&page=2"
 * redactUrl({ url: "/a?invite=x42", parameters: ["invite"], replacement: "***" })
 * // "/a?invite=***"
 * @see {@link redactSecrets} Removes keys and tokens from any text.
 * @see {@link redactObject} Redacts an object, URLs in its strings included.
 */
export function redactUrl(input: string | RedactUrlArgumentsType): string {
    const {
        url,
        parameters = [],
        replacement = "[REDACTED]",
    }: RedactUrlArgumentsType = typeof input === "string"
        ? { url: input }
        : input;

    let result = "";
    let cursor = 0;
    for (const { start, end } of findUrlSecretRanges(
        url,
        parameters.map((name) => normalizeName(name)),
    )) {
        result += url.slice(cursor, start) + replacement;
        cursor = end;
    }

    return result + url.slice(cursor);
}
