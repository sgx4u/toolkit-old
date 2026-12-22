import { safeDecode } from "./decode.util.js";

// A name that ends in one of these holds a secret, whatever comes before it.
const secretEnding =
    /(?:token|secret|secrets|password|passwords|passwd|apikey|signature|secretkey|accesskey|privatekey|credential|credentials|cookie|cookies|authorization)$/;
const secretNames = new Set([
    "pass",
    "pwd",
    "passcode",
    "otp",
    "auth",
    "jwt",
    "session",
    "sessionid",
    "accesskeyid",
    "awsaccesskeyid",
    "xamzcredential",
    "xgoogcredential",
]);

/**
 * Whether a key or parameter name says that its value is a secret. Case, `-`,
 * `_`, `.` and spaces do not count, and `user[password]` is read as
 * `password`.
 *
 * @example
 * isSensitiveName("X-API-Key") // true
 * isSensitiveName("tokenCount") // false
 */
export function isSensitiveName(
    name: string,
    moreNames: ReadonlySet<string> = new Set(),
): boolean {
    const plain = normalizeName(name);

    return (
        secretEnding.test(plain) ||
        secretNames.has(plain) ||
        moreNames.has(plain)
    );
}

/**
 * The form in which names are compared.
 *
 * @example
 * normalizeName("user[Client_Secret]") // "clientsecret"
 */
export function normalizeName(name: string): string {
    const parts = safeDecode(name).split(/[[\]]/);
    const last = parts.reverse().find((part) => part !== "") ?? "";

    return last.toLowerCase().replace(/[-_.\s+]/g, "");
}
