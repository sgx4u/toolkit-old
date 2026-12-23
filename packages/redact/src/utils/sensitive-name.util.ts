import { safeDecode } from "./decode.util.js";

// A name that ends in one of these holds a secret, whatever comes before it.
const secretEnding =
    /(?:token|secret|secrets|password|passwords|passwd|passphrase|apikey|apikeys|signature|secretkey|secretkeybase|accesskey|privatekey|privatekeys|encryptionkey|signingkey|subscriptionkey|authkey|accountkey|passwordconfirm|credential|credentials|cookie|cookies|authorization)$/;
const secretNames = new Set([
    "pass",
    "pwd",
    "passcode",
    "dbpass",
    "confirmpass",
    "otpcode",
    "password2",
    "passwordconfirmation",
    "passwordhash",
    "pin",
    "cvv",
    "cvc",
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
 * Whether a key or parameter name says that its value is a secret. A name whose
 * last word is `pass` or `pwd`, as in `SMTP_PASS` or `userPass`, is one. Case,
 * `-`, `_`, `.` and spaces do not count, and `user[password]` and `password[0]`
 * are read as `password`.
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
        isPasswordWord(readLastWord(name)) ||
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
    return readOwnName(name)
        .toLowerCase()
        .replace(/[-_.\s+]/g, "");
}

/** The name without the brackets and the object names around it. */
function readOwnName(name: string): string {
    const parts = safeDecode(name).split(/[[\]]/);
    const named = parts.reverse().filter((part) => part !== "");
    // A number in brackets is a place in a list, not the name.

    return named.find((part) => !/^\d+$/.test(part)) ?? named[0] ?? "";
}

/** The last word of a name, split at `-`, `_`, `.`, spaces and capitals. */
function readLastWord(name: string): string {
    const words = readOwnName(name).split(
        /[-_.\s+]+|(?<=[a-z\d])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])/,
    );

    return words.filter((word) => word !== "").at(-1) ?? "";
}

/** Whether a word alone says that a password follows. */
function isPasswordWord(word: string): boolean {
    return /^(?:pass|pwd)$/i.test(word);
}
